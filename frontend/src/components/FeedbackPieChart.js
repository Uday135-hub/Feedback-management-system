import React from 'react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Pie } from 'react-chartjs-2';
import './FeedbackPieChart.css';

ChartJS.register(ArcElement, Tooltip, Legend);

function FeedbackPieChart({ data }) {
  // Group data by rating ranges
  const ratingRanges = {
    'Excellent (4.5-5.0)': 0,
    'Good (3.5-4.4)': 0,
    'Average (2.5-3.4)': 0,
    'Poor (1.0-2.4)': 0
  };

  data.forEach(item => {
    const rating = item.averageRating;
    if (rating >= 4.5) {
      ratingRanges['Excellent (4.5-5.0)']++;
    } else if (rating >= 3.5) {
      ratingRanges['Good (3.5-4.4)']++;
    } else if (rating >= 2.5) {
      ratingRanges['Average (2.5-3.4)']++;
    } else {
      ratingRanges['Poor (1.0-2.4)']++;
    }
  });

  const chartData = {
    labels: Object.keys(ratingRanges),
    datasets: [
      {
        label: 'Number of Subjects',
        data: Object.values(ratingRanges),
        backgroundColor: [
          '#10b981', // Green for Excellent
          '#f59e0b', // Yellow for Good
          '#f97316', // Orange for Average
          '#ef4444'  // Red for Poor
        ],
        borderColor: [
          '#059669',
          '#d97706',
          '#ea580c',
          '#dc2626'
        ],
        borderWidth: 2,
        hoverOffset: 4
      }
    ]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          padding: 20,
          usePointStyle: true,
          font: {
            size: 14
          }
        }
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            const label = context.label || '';
            const value = context.parsed;
            const total = context.dataset.data.reduce((a, b) => a + b, 0);
            const percentage = ((value / total) * 100).toFixed(1);
            return `${label}: ${value} subjects (${percentage}%)`;
          }
        }
      }
    }
  };

  // Calculate statistics
  const totalSubjects = data.length;
  const averageRating = totalSubjects > 0 
    ? (data.reduce((sum, item) => sum + item.averageRating, 0) / totalSubjects).toFixed(2)
    : 0;
  const totalResponses = data.reduce((sum, item) => sum + item.totalResponses, 0);

  return (
    <div className="feedback-chart-container">
      <div className="chart-header">
        <h3>Feedback Distribution</h3>
        <div className="chart-stats">
          <div className="stat-item">
            <span className="stat-label">Total Subjects</span>
            <span className="stat-value">{totalSubjects}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Average Rating</span>
            <span className="stat-value">{averageRating}/5</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Total Responses</span>
            <span className="stat-value">{totalResponses}</span>
          </div>
        </div>
      </div>
      
      <div className="chart-wrapper">
        {totalSubjects > 0 ? (
          <Pie data={chartData} options={options} />
        ) : (
          <div className="no-chart-data">
            <i className="bi bi-pie-chart"></i>
            <p>No data available for chart</p>
          </div>
        )}
      </div>

      <div className="chart-insights">
        <h4>Key Insights</h4>
        <ul>
          <li>
            <strong>{ratingRanges['Excellent (4.5-5.0)']} subjects</strong> received excellent ratings
          </li>
          <li>
            <strong>{ratingRanges['Good (3.5-4.4)']} subjects</strong> received good ratings
          </li>
          {ratingRanges['Average (2.5-3.4)'] > 0 && (
            <li>
              <strong>{ratingRanges['Average (2.5-3.4)']} subjects</strong> need improvement
            </li>
          )}
          {ratingRanges['Poor (1.0-2.4)'] > 0 && (
            <li className="warning">
              <strong>{ratingRanges['Poor (1.0-2.4)']} subjects</strong> require immediate attention
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}

export default FeedbackPieChart;