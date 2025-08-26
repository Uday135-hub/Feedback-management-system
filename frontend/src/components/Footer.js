import React from 'react';
import { motion } from 'framer-motion';
import { FaEnvelope, FaPhone, FaMapMarkerAlt, FaGraduationCap, FaLinkedin, FaTwitter, FaFacebook } from 'react-icons/fa';
import './Footer.css';

const Footer = () => {
  return (
    <motion.footer 
      className="app-footer"
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <div className="footer-content">
        <div className="footer-section">
          <div className="footer-logo">
            <FaGraduationCap className="logo-icon" />
            <h3>Feedback Management System</h3>
          </div>
          <p className="footer-description">
            Empowering educational excellence through comprehensive feedback management 
            and analytics for better teaching and learning outcomes.
          </p>
          <div className="social-links">
            <motion.a 
              href="#" 
              aria-label="LinkedIn"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <FaLinkedin />
            </motion.a>
            <motion.a 
              href="#" 
              aria-label="Twitter"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <FaTwitter />
            </motion.a>
            <motion.a 
              href="#" 
              aria-label="Facebook"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <FaFacebook />
            </motion.a>
          </div>
        </div>

        <div className="footer-section">
          <h4>Quick Links</h4>
          <ul className="footer-links">
            <li><a href="#about">About Us</a></li>
            <li><a href="#contact">Contact</a></li>
            <li><a href="#privacy">Privacy Policy</a></li>
            <li><a href="#terms">Terms of Service</a></li>
            <li><a href="#help">Help Center</a></li>
          </ul>
        </div>

        <div className="footer-section">
          <h4>Features</h4>
          <ul className="footer-links">
            <li><a href="#feedback">Student Feedback</a></li>
            <li><a href="#analytics">Analytics Dashboard</a></li>
            <li><a href="#reports">Comprehensive Reports</a></li>
            <li><a href="#management">User Management</a></li>
            <li><a href="#insights">Performance Insights</a></li>
          </ul>
        </div>

        <div className="footer-section">
          <h4>Contact Info</h4>
          <div className="contact-info">
            <div className="contact-item">
              <FaMapMarkerAlt />
              <span>123 Education Street, Academic City, AC 12345</span>
            </div>
            <div className="contact-item">
              <FaPhone />
              <span>+1 (555) 123-4567</span>
            </div>
            <div className="contact-item">
              <FaEnvelope />
              <span>feedback@university.edu</span>
            </div>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="footer-bottom-content">
          <p>&copy; 2025 Feedback Management System. All rights reserved.</p>
          <p>Designed with ❤️ for educational excellence</p>
        </div>
      </div>
    </motion.footer>
  );
};

export default Footer;
