# PDF Generation Feature

## Overview
The Feedback Management System now includes comprehensive PDF generation capabilities for analytics reports and submission statistics.

## Features Implemented

### 1. Faculty Analytics PDF Report
- **Location**: Available in the Faculty Analytics component (pie chart section)
- **Button**: "Download PDF Report" button in the chart header
- **Content Includes**:
  - Institution header with selected filters (year, term, section, branch)
  - Student submission statistics (total, submitted, not submitted, percentage)
  - Faculty feedback analysis table with:
    - Faculty name
    - Subjects taught
    - Average rating
    - Total responses
    - Response percentage
  - Performance highlights (best performer, needs improvement)
  - Optional: Chart images converted to base64 using html2canvas
  - Footer with generation date and signature field

### 2. Detailed Submission Report PDF
- **Location**: Available in the detailed submission statistics modal
- **Button**: "Download PDF" button in the modal header
- **Content Includes**:
  - Report filters information
  - Summary statistics (total students, submitted, not submitted, submission rate)
  - Individual student submission status table
  - Color-coded submission status (green for submitted, red for not submitted)
  - Footer with generation date and signature field

## Technical Implementation

### Dependencies
- `jspdf`: Core PDF generation library
- `jspdf-autotable`: Table generation for jsPDF
- `html2canvas`: Chart image conversion

### Key Files
- `src/utils/pdfGenerator.js`: Main PDF generation utilities
- `src/components/FacultyAnalyticsPieChart.js`: Analytics PDF integration
- `src/components/HodDashboard.js`: Submission report PDF integration

### Usage
1. Navigate to the HOD Dashboard
2. For Analytics Report:
   - Go to Analytics tab
   - Select year, term, and section filters
   - Click "Download PDF Report" button
3. For Submission Report:
   - Go to Submissions tab
   - Click "View Details" for any section
   - Click "Download PDF" in the modal

### PDF Features
- Professional header with institution branding
- Color-coded data highlighting (best/worst performers)
- Responsive table layouts
- Multiple page support
- Timestamped filename generation
- Loading states with visual feedback
- Error handling with user notifications

### File Naming Convention
- Analytics Report: `Feedback_Analytics_Report_YYYYMMDD_HHMMSS.pdf`
- Submission Report: `Student_Submission_Report_YYYYMMDD_HHMMSS.pdf`

## Error Handling
- Loading states during PDF generation
- Error messages for failed operations
- Disabled buttons during processing
- Console logging for debugging

## Future Enhancements
- Custom institution logos
- Advanced chart embedding
- Batch report generation
- Email integration
- Report scheduling
