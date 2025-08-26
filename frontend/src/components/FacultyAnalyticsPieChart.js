import React, { useRef } from 'react';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  Title
} from 'chart.js';
import { Pie } from 'react-chartjs-2';
import { motion } from 'framer-motion';
import { FaTrophy, FaDownload, FaChartPie, FaUsers, FaStar } from 'react-icons/fa';
import { generateFeedbackAnalyticsPDF } from '../utils/pdfGenerator';
import './FacultyAnalyticsPieChart.css';

// Register ChartJS components
ChartJS.register(ArcElement, Tooltip, Legend, Title);

const FacultyAnalyticsPieChart = ({ analyticsData, submissionStats, filters }) => {
  const chartContainerRef = useRef(null);
  const [isGeneratingPDF, setIsGeneratingPDF] = React.useState(false);

  if (!analyticsData || !analyticsData.facultyAnalytics || analyticsData.facultyAnalytics.length === 0) {
    return (
      <motion.div 
        className="no-chart-data"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <FaChartPie />
        <p>No data available for pie chart</p>
      </motion.div>
    );
  }

  const handleDownloadPDF = async () => {
    try {
      setIsGeneratingPDF(true);
      const filename = await generateFeedbackAnalyticsPDF(
        analyticsData, 
        submissionStats, 
        filters, 
        chartContainerRef
      );
      console.log('PDF generated successfully:', filename);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Error generating PDF. Please try again.');
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  // Generate colors for each faculty
  const generateColors = (count) => {
    const colors = [
      '#FF6B6B', // Coral Red
      '#4ECDC4', // Teal
      '#45B7D1', // Sky Blue
      '#96CEB4', // Mint Green
      '#FECA57', // Golden Yellow
      '#FF9FF3', // Pink
      '#54A0FF', // Blue
      '#5F27CD', // Purple
      '#00D2D3', // Cyan
      '#FF9F43', // Orange
      '#10AC84', // Green
      '#EE5A24', // Red Orange
      '#0984E3', // Royal Blue
      '#6C5CE7', // Lavender
      '#FD79A8', // Hot Pink
      '#FDCB6E', // Peach
      '#6C5CE7', // Violet
      '#00B894', // Emerald
      '#E17055', // Terra Cotta
      '#74B9FF'  // Light Blue
    ];
    
    // If we need more colors than available, generate additional ones
    if (count > colors.length) {
      const additionalColors = [];
      for (let i = colors.length; i < count; i++) {
        // Generate HSL colors for additional faculties
        const hue = (i * 137.508) % 360; // Golden angle approximation for good distribution
        const saturation = 65 + (i % 3) * 10; // Vary saturation slightly
        const lightness = 50 + (i % 4) * 5; // Vary lightness slightly
        additionalColors.push(`hsl(${hue}, ${saturation}%, ${lightness}%)`);
      }
      return [...colors, ...additionalColors];
    }
    
    return colors.slice(0, count);
  };

  const facultyData = analyticsData.facultyAnalytics;
  const colors = generateColors(facultyData.length);
  
  // Create hover colors (slightly lighter versions)
  const hoverColors = colors.map(color => {
    if (color.startsWith('#')) {
      // Convert hex to RGB and lighten
      const r = parseInt(color.slice(1, 3), 16);
      const g = parseInt(color.slice(3, 5), 16);
      const b = parseInt(color.slice(5, 7), 16);
      return `rgba(${Math.min(255, r + 30)}, ${Math.min(255, g + 30)}, ${Math.min(255, b + 30)}, 0.8)`;
    }
    return color; // For HSL colors, return as is
  });

  // Prepare data for pie chart - using response percentage
  const pieData = {
    labels: facultyData.map(faculty => faculty.faculty),
    datasets: [
      {
        label: 'Response Share (%)',
        data: facultyData.map(faculty => faculty.responsePercentage),
        backgroundColor: colors,
        borderColor: '#ffffff',
        borderWidth: 3,
        hoverBackgroundColor: hoverColors,
        hoverBorderColor: '#ffffff',
        hoverBorderWidth: 4,
        hoverOffset: 8
      }
    ]
  };

  // Chart options
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      title: {
        display: true,
        text: 'Faculty Response Share Distribution',
        font: {
          size: 16,
          weight: 'bold'
        },
        color: '#374151'
      },
      legend: {
        position: 'bottom',
        labels: {
          padding: 20,
          usePointStyle: true,
          generateLabels: function(chart) {
            const data = chart.data;
            if (data.labels.length && data.datasets.length) {
              return data.labels.map((label, i) => {
                const faculty = facultyData[i];
                return {
                  text: `${label} (${faculty.overallAverageRating}/5)`,
                  fillStyle: data.datasets[0].backgroundColor[i],
                  strokeStyle: data.datasets[0].borderColor[i],
                  lineWidth: data.datasets[0].borderWidth,
                  pointStyle: 'circle',
                  hidden: isNaN(data.datasets[0].data[i]) || chart.getDatasetMeta(0).data[i].hidden,
                  index: i
                };
              });
            }
            return [];
          }
        }
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            const faculty = facultyData[context.dataIndex];
            return [
              `${context.label}`,
              `Response Share: ${context.parsed}%`,
              `Average Rating: ${faculty.overallAverageRating}/5`,
              `Total Responses: ${faculty.totalResponses}`,
              `Subjects: ${faculty.subjects.length}`
            ];
          }
        },
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: '#fff',
        bodyColor: '#fff',
        borderColor: '#ddd',
        borderWidth: 1
      }
    },
    interaction: {
      intersect: false,
      mode: 'index'
    }
  };

  // Additional chart showing average ratings with distinct colors
  const ratingColors = facultyData.map((faculty, index) => {
    // Use distinct colors but maintain rating-based color intensity
    const baseColor = colors[index];
    const rating = faculty.overallAverageRating;
    
    // Apply rating-based opacity/brightness
    if (rating >= 4.5) {
      return baseColor; // Full intensity for excellent
    } else if (rating >= 3.5) {
      return baseColor + 'DD'; // Slightly transparent for good
    } else if (rating >= 2.5) {
      return baseColor + 'AA'; // More transparent for average
    } else {
      return baseColor + '77'; // Most transparent for poor
    }
  });

  const ratingData = {
    labels: facultyData.map(faculty => faculty.faculty),
    datasets: [
      {
        label: 'Average Rating',
        data: facultyData.map(faculty => faculty.overallAverageRating),
        backgroundColor: ratingColors,
        borderColor: '#ffffff',
        borderWidth: 3,
        hoverBackgroundColor: ratingColors.map(color => color + 'CC'),
        hoverBorderColor: '#ffffff',
        hoverBorderWidth: 4,
        hoverOffset: 8
      }
    ]
  };

  const ratingOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      title: {
        display: true,
        text: 'Faculty Average Rating Distribution',
        font: {
          size: 16,
          weight: 'bold'
        },
        color: '#374151'
      },
      legend: {
        position: 'bottom',
        labels: {
          padding: 20,
          usePointStyle: true,
          generateLabels: function(chart) {
            const data = chart.data;
            if (data.labels.length && data.datasets.length) {
              return data.labels.map((label, i) => {
                const faculty = facultyData[i];
                const rating = faculty.overallAverageRating;
                let ratingLabel = 'Poor';
                if (rating >= 4.5) ratingLabel = 'Excellent';
                else if (rating >= 3.5) ratingLabel = 'Good';
                else if (rating >= 2.5) ratingLabel = 'Average';
                
                return {
                  text: `${label} (${rating}/5 - ${ratingLabel})`,
                  fillStyle: data.datasets[0].backgroundColor[i],
                  strokeStyle: '#fff',
                  lineWidth: 2,
                  pointStyle: 'circle',
                  hidden: isNaN(data.datasets[0].data[i]) || chart.getDatasetMeta(0).data[i].hidden,
                  index: i
                };
              });
            }
            return [];
          }
        }
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            const faculty = facultyData[context.dataIndex];
            return [
              `${context.label}`,
              `Average Rating: ${context.parsed}/5`,
              `Total Responses: ${faculty.totalResponses}`,
              `Response Share: ${faculty.responsePercentage}%`
            ];
          }
        },
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: '#fff',
        bodyColor: '#fff',
        borderColor: '#ddd',
        borderWidth: 1
      }
    }
  };

  return (
    <motion.div 
      className="faculty-pie-charts"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      {/* Download PDF Button */}
      <div className="chart-header">
        <h3><FaChartPie className="header-icon" /> Faculty Analytics</h3>
        <motion.button 
          className="download-pdf-btn"
          onClick={handleDownloadPDF}
          disabled={isGeneratingPDF}
          title="Download Analytics Report as PDF"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <FaDownload className={isGeneratingPDF ? 'spin' : ''} />
          {isGeneratingPDF ? 'Generating PDF...' : 'Download PDF Report'}
        </motion.button>
      </div>

      <motion.div 
        className="charts-container" 
        ref={chartContainerRef}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.5 }}
      >
        <motion.div 
          className="chart-wrapper"
          initial={{ x: -50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          <div className="chart-container">
            <Pie data={pieData} options={options} />
          </div>
        </motion.div>
        
        <motion.div 
          className="chart-wrapper"
          initial={{ x: 50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.5 }}
        >
          <div className="chart-container">
            <Pie data={ratingData} options={ratingOptions} />
          </div>
        </motion.div>
      </motion.div>

      {/* Summary Statistics */}
      <motion.div 
        className="chart-summary"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.5 }}
      >
        <div className="summary-stats">
          <motion.div 
            className="stat-card"
            whileHover={{ scale: 1.05 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            <h4><FaUsers /> Total Faculties</h4>
            <span className="stat-number">{analyticsData.summary.totalFaculties}</span>
          </motion.div>
          <motion.div 
            className="stat-card"
            whileHover={{ scale: 1.05 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            <h4><FaUsers /> Total Responses</h4>
            <span className="stat-number">{analyticsData.summary.totalResponses}</span>
          </motion.div>
          <motion.div 
            className="stat-card"
            whileHover={{ scale: 1.05 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            <h4><FaStar /> Avg. Rating</h4>
            <span className="stat-number">{analyticsData.summary.averageRating}/5</span>
          </motion.div>
        </div>

        {analyticsData.summary.highestRated && (
          <motion.div 
            className="performance-highlights"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.6, duration: 0.5 }}
          >
            <motion.div 
              className="highlight best-performer"
              whileHover={{ scale: 1.02 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <h5><FaTrophy /> Best Performer</h5>
              <p><strong>{analyticsData.summary.highestRated.faculty}</strong></p>
              <p>{analyticsData.summary.highestRated.overallAverageRating}/5 rating</p>
            </motion.div>
          </motion.div>
        )}
      </motion.div>
    </motion.div>
  );
};

export default FacultyAnalyticsPieChart;
