import Feedback from '../models/Feedback.js';
import Subject from '../models/Subject.js';
import User from '../models/User.js';


// Get overall feedback averages for HOD's department
export const getFeedbackSummary = async (req, res) => {
  try {
    const { branch } = req.user;

    const feedbackData = await Feedback.aggregate([
      { $match: { branch: branch } },
      {
        $group: {
          _id: {
            subjectCode: '$subjectCode',
            section: '$section',
            year: '$year',
            term: '$term',
            branch: '$branch'
          },
          averageRating: { $avg: '$overallRating' },
          totalResponses: { $sum: 1 }
        }
      },
      {
        $lookup: {
          from: 'subjects',
          let: { 
            subjectCode: '$_id.subjectCode',
            branch: '$branch',
            section: '$_id.section'
          },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ['$subjectCode', '$$subjectCode'] },
                    { $eq: ['$branch', '$$branch'] },
                    // Filter by section type for MCA branch
                    {
                      $cond: {
                        if: { $eq: ['$$branch', 'MCA'] },
                        then: {
                          $eq: [
                            '$sectionType',
                            {
                              $cond: {
                                if: { $eq: ['$$section', 'DS'] },
                                then: 'DS',
                                else: 'Regular'
                              }
                            }
                          ]
                        },
                        else: true
                      }
                    }
                  ]
                }
              }
            }
          ],
          as: 'subject'
        }
      },
      { $unwind: '$subject' },
      {
        $project: {
          subjectCode: '$_id.subjectCode',
          subjectName: '$subject.subjectName',
          section: '$_id.section',
          year: '$_id.year',
          term: '$_id.term',
          branch: '$_id.branch',
          averageRating: { $round: ['$averageRating', 2] },
          totalResponses: 1
        }
      },
      { $sort: { year: 1, term: 1, section: 1 } }
    ]);

    res.json(feedbackData);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching feedback summary', error: error.message });
  }
};

// Get section-wise performance
export const getSectionPerformance = async (req, res) => {
  try {
    const { branch } = req.user;

    const sectionData = await Feedback.aggregate([
      { $match: { branch: branch } },
      {
        $group: {
          _id: {
            section: '$section',
            year: '$year'
          },
          averageRating: { $avg: '$overallRating' },
          totalSubjects: { $addToSet: '$subjectCode' },
          totalResponses: { $sum: 1 }
        }
      },
      {
        $project: {
          section: '$_id.section',
          year: '$_id.year',
          averageRating: { $round: ['$averageRating', 2] },
          totalSubjects: { $size: '$totalSubjects' },
          totalResponses: 1
        }
      },
      { $sort: { year: 1, section: 1 } }
    ]);

    res.json(sectionData);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching section performance', error: error.message });
  }
};

// Get detailed feedback for a subject
export const getSubjectFeedback = async (req, res) => {
  try {
    const { subjectCode } = req.params;
    const { branch } = req.user;

    const feedbacks = await Feedback.find({ 
      subjectCode: subjectCode,
      branch: branch 
    }).select('-studentId');

    res.json(feedbacks);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching subject feedback', error: error.message });
  }
};

// Get feedback submission statistics
export const getFeedbackSubmissionStats = async (req, res) => {
  try {
    const { branch } = req.user;
    const { year, term } = req.query;

    // Build match conditions
    let matchCondition = { branch: branch };
    if (year) matchCondition.year = parseInt(year);

    // Get total students by section
    const totalStudentsBySection = await User.aggregate([
      { $match: matchCondition },
      {
        $group: {
          _id: {
            section: '$section',
            year: '$year'
          },
          totalStudents: { $sum: 1 }
        }
      }
    ]);

    // Get submitted feedback counts by section and term
    let feedbackMatchCondition = { branch: branch };
    if (year) feedbackMatchCondition.year = parseInt(year);
    if (term) feedbackMatchCondition.term = parseInt(term);

    const submittedFeedbackBySection = await Feedback.aggregate([
      { $match: feedbackMatchCondition },
      {
        $group: {
          _id: {
            section: '$section',
            year: '$year',
            term: '$term',
            studentId: '$studentId'
          }
        }
      },
      {
        $group: {
          _id: {
            section: '$_id.section',
            year: '$_id.year',
            term: '$_id.term'
          },
          submittedCount: { $sum: 1 }
        }
      }
    ]);

    // Combine the data
    const submissionStats = totalStudentsBySection.map(sectionData => {
      const { section, year } = sectionData._id;
      const totalStudents = sectionData.totalStudents;

      // Find submitted feedback for each term
      const termStats = [];
      for (let termNum = 1; termNum <= 4; termNum++) {
        const feedbackData = submittedFeedbackBySection.find(fb => 
          fb._id.section === section && 
          fb._id.year === year && 
          fb._id.term === termNum
        );
        
        const submittedCount = feedbackData ? feedbackData.submittedCount : 0;
        const notSubmittedCount = totalStudents - submittedCount;
        
        termStats.push({
          term: termNum,
          totalStudents,
          submittedCount,
          notSubmittedCount,
          submissionPercentage: totalStudents > 0 ? Math.round((submittedCount / totalStudents) * 100) : 0
        });
      }

      return {
        section,
        year,
        totalStudents,
        termStats
      };
    });

    res.json(submissionStats);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching submission statistics', error: error.message });
  }
};

// Get detailed submission statistics with student information
export const getDetailedSubmissionStats = async (req, res) => {
  try {
    const { branch } = req.user;
    const { year, term, section } = req.query;

    // Build match conditions for students
    let studentMatchCondition = { branch: branch, role: 'student' };
    if (year) studentMatchCondition.year = parseInt(year);
    if (section) studentMatchCondition.section = section;

    // Get all students in the section
    const allStudents = await User.find(studentMatchCondition).select('userId name rollNo section year');

    // Build match conditions for feedback
    let feedbackMatchCondition = { branch: branch };
    if (year) feedbackMatchCondition.year = parseInt(year);
    if (term) feedbackMatchCondition.term = parseInt(term);
    if (section) feedbackMatchCondition.section = section;

    // Get all subjects for the given criteria
    let subjectMatchCondition = {
      branch: branch,
      ...(year && { year: parseInt(year) }),
      ...(term && { term: parseInt(term) })
    };
    
    // If MCA branch and section is specified, filter by section type
    if (branch === 'MCA' && section) {
      // Determine section type based on section name
      // DS section should have sectionType "DS", all others should be "Regular"
      const sectionType = section.toUpperCase().includes('DS') ? 'DS' : 'Regular';
      subjectMatchCondition.sectionType = sectionType;
      console.log(`Filtering subjects for section: ${section}, sectionType: ${sectionType}`);
    }

    const subjects = await Subject.find(subjectMatchCondition)
      .select('subjectCode subjectName sectionType');

    // Get submitted feedbacks
    const submittedFeedbacks = await Feedback.find(feedbackMatchCondition)
      .select('studentId subjectCode year term section');

    // Process student submission data
    const studentStats = allStudents.map(student => {
      const studentFeedbacks = submittedFeedbacks.filter(fb => fb.studentId === student.userId);
      
      const submittedSubjects = studentFeedbacks.map(fb => ({
        subjectCode: fb.subjectCode,
        subjectName: subjects.find(s => s.subjectCode === fb.subjectCode)?.subjectName || 'Unknown'
      }));

      const notSubmittedSubjects = subjects.filter(subject => 
        !submittedSubjects.some(sub => sub.subjectCode === subject.subjectCode)
      ).map(subject => ({
        subjectCode: subject.subjectCode,
        subjectName: subject.subjectName
      }));

      return {
        studentId: student.userId,
        name: student.name,
        rollNo: student.rollNo,
        section: student.section,
        year: student.year,
        submittedSubjects,
        notSubmittedSubjects,
        submittedCount: submittedSubjects.length,
        notSubmittedCount: notSubmittedSubjects.length,
        totalSubjects: subjects.length,
        completionPercentage: subjects.length > 0 ? Math.round((submittedSubjects.length / subjects.length) * 100) : 0
      };
    });

    // Calculate overall statistics
    const overallStats = {
      totalStudents: allStudents.length,
      totalSubjects: subjects.length,
      totalPossibleSubmissions: allStudents.length * subjects.length,
      totalActualSubmissions: submittedFeedbacks.length,
      overallCompletionPercentage: allStudents.length * subjects.length > 0 ? 
        Math.round((submittedFeedbacks.length / (allStudents.length * subjects.length)) * 100) : 0
    };

    res.json({
      overallStats,
      studentStats,
      subjects: subjects.map(s => ({ subjectCode: s.subjectCode, subjectName: s.subjectName }))
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching detailed submission statistics', error: error.message });
  }
};

// Get feedback analytics data
export const getFeedbackAnalytics = async (req, res) => {
  try {
    const { branch } = req.user;
    const { year, term, section } = req.query;

    // Build match conditions
    let matchCondition = { branch: branch };
    if (year) matchCondition.year = parseInt(year);
    if (term) matchCondition.term = parseInt(term);
    if (section) matchCondition.section = section;

    // Get feedback data with subject details
    const analyticsData = await Feedback.aggregate([
      { $match: matchCondition },
      {
        $lookup: {
          from: 'subjects',
          let: { 
            subjectCode: '$subjectCode',
            branch: '$branch',
            section: '$section'
          },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ['$subjectCode', '$$subjectCode'] },
                    { $eq: ['$branch', '$$branch'] },
                    // Filter by section type for MCA branch
                    {
                      $cond: {
                        if: { $eq: ['$$branch', 'MCA'] },
                        then: {
                          $eq: [
                            '$sectionType',
                            {
                              $cond: {
                                if: { $eq: ['$$section', 'DS'] },
                                then: 'DS',
                                else: 'Regular'
                              }
                            }
                          ]
                        },
                        else: true
                      }
                    }
                  ]
                }
              }
            }
          ],
          as: 'subject'
        }
      },
      { $unwind: '$subject' },
      {
        $group: {
          _id: {
            faculty: '$subject.faculty',
            subjectCode: '$subjectCode',
            subjectName: '$subject.subjectName'
          },
          averageRating: { $avg: '$overallRating' },
          totalResponses: { $sum: 1 },
          ratings: { $push: '$overallRating' }
        }
      },
      {
        $group: {
          _id: '$_id.faculty',
          subjects: {
            $push: {
              subjectCode: '$_id.subjectCode',
              subjectName: '$_id.subjectName',
              averageRating: { $round: ['$averageRating', 2] },
              totalResponses: '$totalResponses'
            }
          },
          overallAverageRating: { $avg: '$averageRating' },
          totalResponses: { $sum: '$totalResponses' }
        }
      },
      {
        $project: {
          faculty: '$_id',
          subjects: 1,
          overallAverageRating: { $round: ['$overallAverageRating', 2] },
          totalResponses: 1
        }
      },
      { $sort: { overallAverageRating: -1 } }
    ]);

    // Calculate percentages and identify highest/lowest
    const totalResponses = analyticsData.reduce((sum, faculty) => sum + faculty.totalResponses, 0);
    
    const facultyAnalytics = analyticsData.map((faculty, index) => ({
      ...faculty,
      responsePercentage: totalResponses > 0 ? Math.round((faculty.totalResponses / totalResponses) * 100) : 0,
      rank: index + 1
    }));

    const result = {
      facultyAnalytics,
      summary: {
        totalFaculties: facultyAnalytics.length,
        totalResponses,
        highestRated: facultyAnalytics[0] || null,
        lowestRated: facultyAnalytics[facultyAnalytics.length - 1] || null,
        averageRating: facultyAnalytics.length > 0 ? 
          Math.round((facultyAnalytics.reduce((sum, f) => sum + f.overallAverageRating, 0) / facultyAnalytics.length) * 100) / 100 : 0
      }
    };

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching feedback analytics', error: error.message });
  }
};