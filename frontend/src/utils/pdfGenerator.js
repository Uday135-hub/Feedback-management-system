import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import html2canvas from 'html2canvas';

export const generateFeedbackAnalyticsPDF = async (analyticsData, submissionStats, filters, chartRef = null) => {
  const pdf = new jsPDF();
  let yPosition = 20;

  // Helper function to add text with word wrap
  const addText = (text, x, y, maxWidth = 170, fontSize = 12) => {
    pdf.setFontSize(fontSize);
    const textLines = pdf.splitTextToSize(text, maxWidth);
    pdf.text(textLines, x, y);
    return y + (textLines.length * (fontSize * 0.4)); // Return new Y position
  };

  // Add header
  pdf.setFillColor(41, 128, 185);
  pdf.rect(0, 0, 210, 30, 'F');
  
  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(18);
  pdf.setFont('helvetica', 'bold');
  pdf.text('FEEDBACK MANAGEMENT SYSTEM', 20, 15);
  
  pdf.setFontSize(12);
  pdf.setFont('helvetica', 'normal');
  pdf.text('Analytics Report', 20, 22);

  // Reset text color
  pdf.setTextColor(0, 0, 0);
  yPosition = 40;

  // Add filters information
  pdf.setFontSize(14);
  pdf.setFont('helvetica', 'bold');
  yPosition = addText('Report Filters:', 20, yPosition, 170, 14);
  
  pdf.setFontSize(11);
  pdf.setFont('helvetica', 'normal');
  yPosition = addText(`Academic Year: ${filters.year || 'All Years'}`, 20, yPosition + 5, 170, 11);
  yPosition = addText(`Term: ${filters.term || 'All Terms'}`, 20, yPosition + 2, 170, 11);
  yPosition = addText(`Branch: ${filters.branch || 'All Branches'}`, 20, yPosition + 2, 170, 11);
  yPosition = addText(`Section: ${filters.section || 'All Sections'}`, 20, yPosition + 2, 170, 11);
  
  yPosition += 15;

  // Add submission statistics
  if (submissionStats) {
    pdf.setFontSize(14);
    pdf.setFont('helvetica', 'bold');
    yPosition = addText('Student Submission Statistics:', 20, yPosition, 170, 14);
    
    const statsData = [
      ['Total Students', submissionStats.totalStudents?.toString() || '0'],
      ['Submitted Feedback', submissionStats.submittedCount?.toString() || '0'],
      ['Not Submitted', submissionStats.notSubmittedCount?.toString() || '0'],
      ['Submission Rate', `${submissionStats.submissionPercentage?.toFixed(1) || '0'}%`]
    ];

    autoTable(pdf, {
      startY: yPosition + 5,
      head: [['Metric', 'Count']],
      body: statsData,
      theme: 'grid',
      headStyles: { fillColor: [52, 152, 219], textColor: 255 },
      alternateRowStyles: { fillColor: [245, 245, 245] },
      margin: { left: 20, right: 20 },
      styles: { fontSize: 10 }
    });

    yPosition = pdf.lastAutoTable.finalY + 20;
  }

  // Add faculty feedback table
  if (analyticsData && analyticsData.facultyAnalytics && analyticsData.facultyAnalytics.length > 0) {
    // Check if we need a new page
    if (yPosition > 250) {
      pdf.addPage();
      yPosition = 20;
    }

    pdf.setFontSize(14);
    pdf.setFont('helvetica', 'bold');
    yPosition = addText('Faculty Feedback Analysis:', 20, yPosition, 170, 14);

    // Prepare faculty data for table
    const facultyTableData = analyticsData.facultyAnalytics.map((faculty, index) => [
      (index + 1).toString(),
      faculty.faculty || 'N/A',
      faculty.subjects?.join(', ') || 'N/A',
      faculty.overallAverageRating?.toFixed(2) || '0.00',
      faculty.totalResponses?.toString() || '0',
      `${faculty.responsePercentage?.toFixed(1) || '0'}%`
    ]);

    autoTable(pdf, {
      startY: yPosition + 5,
      head: [['#', 'Faculty Name', 'Subjects', 'Avg Rating', 'Total Responses', 'Response %']],
      body: facultyTableData,
      theme: 'grid',
      headStyles: { fillColor: [52, 152, 219], textColor: 255 },
      alternateRowStyles: { fillColor: [245, 245, 245] },
      margin: { left: 20, right: 20 },
      styles: { fontSize: 9, cellPadding: 3 },
      columnStyles: {
        0: { halign: 'center', cellWidth: 10 },
        1: { cellWidth: 35 },
        2: { cellWidth: 45 },
        3: { halign: 'center', cellWidth: 20 },
        4: { halign: 'center', cellWidth: 25 },
        5: { halign: 'center', cellWidth: 20 }
      },
      didParseCell: function(data) {
        // Highlight highest and lowest performers
        if (data.row.index !== undefined && analyticsData.summary) {
          const faculty = analyticsData.facultyAnalytics[data.row.index];
          if (faculty && analyticsData.summary.highestRated && 
              faculty.faculty === analyticsData.summary.highestRated.faculty) {
            data.cell.styles.fillColor = [212, 237, 218]; // Green for highest
          } else if (faculty && analyticsData.summary.lowestRated && 
                     faculty.faculty === analyticsData.summary.lowestRated.faculty) {
            data.cell.styles.fillColor = [248, 215, 218]; // Red for lowest
          }
        }
      }
    });

    yPosition = pdf.lastAutoTable.finalY + 15;
  }

  // Add performance highlights
  if (analyticsData && analyticsData.summary) {
    // Check if we need a new page
    if (yPosition > 230) {
      pdf.addPage();
      yPosition = 20;
    }

    pdf.setFontSize(14);
    pdf.setFont('helvetica', 'bold');
    yPosition = addText('Performance Highlights:', 20, yPosition, 170, 14);

    pdf.setFontSize(11);
    pdf.setFont('helvetica', 'normal');

    if (analyticsData.summary.highestRated) {
      yPosition = addText(`🏆 Best Performer: ${analyticsData.summary.highestRated.faculty}`, 20, yPosition + 8, 170, 11);
      yPosition = addText(`   Rating: ${analyticsData.summary.highestRated.overallAverageRating}/5`, 20, yPosition + 2, 170, 11);
    }

    if (analyticsData.summary.lowestRated && analyticsData.summary.totalFaculties > 1) {
      yPosition = addText(`📈 Needs Improvement: ${analyticsData.summary.lowestRated.faculty}`, 20, yPosition + 8, 170, 11);
      yPosition = addText(`   Rating: ${analyticsData.summary.lowestRated.overallAverageRating}/5`, 20, yPosition + 2, 170, 11);
    }

    yPosition = addText(`Average Rating: ${analyticsData.summary.averageRating}/5`, 20, yPosition + 8, 170, 11);
    yPosition = addText(`Total Responses: ${analyticsData.summary.totalResponses}`, 20, yPosition + 2, 170, 11);

    yPosition += 20;
  }

  // Add chart image if available
  if (chartRef && chartRef.current) {
    try {
      // Check if we need a new page for the chart
      if (yPosition > 150) {
        pdf.addPage();
        yPosition = 20;
      }

      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'bold');
      yPosition = addText('Analytics Charts:', 20, yPosition, 170, 14);

      const canvas = await html2canvas(chartRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff'
      });
      
      const imgData = canvas.toDataURL('image/png');
      const imgWidth = 170;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      // Add the chart image
      pdf.addImage(imgData, 'PNG', 20, yPosition + 10, imgWidth, Math.min(imgHeight, 100));
      yPosition += Math.min(imgHeight, 100) + 20;
    } catch (error) {
      console.error('Error adding chart to PDF:', error);
      yPosition = addText('Chart could not be generated', 20, yPosition + 10, 170, 10);
    }
  }

  // Add footer
  const pageCount = pdf.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    pdf.setPage(i);
    
    // Footer background
    pdf.setFillColor(240, 240, 240);
    pdf.rect(0, 280, 210, 17, 'F');
    
    pdf.setFontSize(8);
    pdf.setTextColor(100, 100, 100);
    pdf.text(`Generated on: ${new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })}`, 20, 290);
    
    pdf.text(`Page ${i} of ${pageCount}`, 180, 290);
    
    // Signature field
    pdf.text('Authorized Signature: ________________________', 20, 285);
  }

  // Generate filename with timestamp
  const timestamp = new Date().toISOString().slice(0, 19).replace(/[:-]/g, '').replace('T', '_');
  const filename = `Feedback_Analytics_Report_${timestamp}.pdf`;

  // Save the PDF
  pdf.save(filename);
  
  return filename;
};

export const generateDetailedSubmissionPDF = async (submissionData, filters) => {
  const pdf = new jsPDF();
  let yPosition = 20;

  // Helper function
  const addText = (text, x, y, maxWidth = 170, fontSize = 12) => {
    pdf.setFontSize(fontSize);
    const textLines = pdf.splitTextToSize(text, maxWidth);
    pdf.text(textLines, x, y);
    return y + (textLines.length * (fontSize * 0.4));
  };

  // Add header
  pdf.setFillColor(41, 128, 185);
  pdf.rect(0, 0, 210, 30, 'F');
  
  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(18);
  pdf.setFont('helvetica', 'bold');
  pdf.text('STUDENT SUBMISSION REPORT', 20, 15);
  
  pdf.setFontSize(12);
  pdf.setFont('helvetica', 'normal');
  pdf.text('Detailed Feedback Submission Status', 20, 22);

  pdf.setTextColor(0, 0, 0);
  yPosition = 40;

  // Add filters
  pdf.setFontSize(14);
  pdf.setFont('helvetica', 'bold');
  yPosition = addText('Report Filters:', 20, yPosition, 170, 14);
  
  pdf.setFontSize(11);
  pdf.setFont('helvetica', 'normal');
  yPosition = addText(`Branch: ${filters.branch}`, 20, yPosition + 5, 170, 11);
  yPosition = addText(`Year: ${filters.year}`, 20, yPosition + 2, 170, 11);
  yPosition = addText(`Term: ${filters.term}`, 20, yPosition + 2, 170, 11);
  yPosition = addText(`Section: ${filters.section}`, 20, yPosition + 2, 170, 11);

  yPosition += 15;

  // Summary statistics
  if (submissionData) {
    const summaryData = [
      ['Total Students', submissionData.totalStudents?.toString() || '0'],
      ['Submitted', submissionData.submittedCount?.toString() || '0'],
      ['Not Submitted', submissionData.notSubmittedCount?.toString() || '0'],
      ['Submission Rate', `${submissionData.submissionPercentage?.toFixed(1) || '0'}%`]
    ];

    autoTable(pdf, {
      startY: yPosition,
      head: [['Metric', 'Count']],
      body: summaryData,
      theme: 'grid',
      headStyles: { fillColor: [52, 152, 219], textColor: 255 },
      margin: { left: 20, right: 20 },
      styles: { fontSize: 10 }
    });

    yPosition = pdf.lastAutoTable.finalY + 20;

    // Student details if available
    if (submissionData.students && submissionData.students.length > 0) {
      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'bold');
      yPosition = addText('Individual Student Status:', 20, yPosition, 170, 14);

      const studentTableData = submissionData.students.map((student, index) => [
        (index + 1).toString(),
        student.name || 'N/A',
        student.rollNumber || 'N/A',
        student.hasSubmitted ? 'Yes' : 'No',
        student.submissionDate ? new Date(student.submissionDate).toLocaleDateString() : 'N/A'
      ]);

      autoTable(pdf, {
        startY: yPosition + 5,
        head: [['#', 'Student Name', 'Roll Number', 'Submitted', 'Date']],
        body: studentTableData,
        theme: 'grid',
        headStyles: { fillColor: [52, 152, 219], textColor: 255 },
        alternateRowStyles: { fillColor: [245, 245, 245] },
        margin: { left: 20, right: 20 },
        styles: { fontSize: 9 },
        columnStyles: {
          0: { halign: 'center', cellWidth: 15 },
          1: { cellWidth: 50 },
          2: { cellWidth: 30 },
          3: { halign: 'center', cellWidth: 25 },
          4: { halign: 'center', cellWidth: 35 }
        },
        didParseCell: function(data) {
          if (data.column.index === 3) { // Submitted column
            if (data.cell.text[0] === 'Yes') {
              data.cell.styles.fillColor = [212, 237, 218]; // Green
            } else if (data.cell.text[0] === 'No') {
              data.cell.styles.fillColor = [248, 215, 218]; // Red
            }
          }
        }
      });
    }
  }

  // Add footer
  const pageCount = pdf.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    pdf.setPage(i);
    
    pdf.setFillColor(240, 240, 240);
    pdf.rect(0, 280, 210, 17, 'F');
    
    pdf.setFontSize(8);
    pdf.setTextColor(100, 100, 100);
    pdf.text(`Generated on: ${new Date().toLocaleDateString()}`, 20, 290);
    pdf.text(`Page ${i} of ${pageCount}`, 180, 290);
    pdf.text('Authorized Signature: ________________________', 20, 285);
  }

  const timestamp = new Date().toISOString().slice(0, 19).replace(/[:-]/g, '').replace('T', '_');
  const filename = `Student_Submission_Report_${timestamp}.pdf`;
  
  pdf.save(filename);
  return filename;
};
