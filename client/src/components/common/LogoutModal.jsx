/**
 * ============================================
 * LOGOUT MODAL COMPONENT - LogoutModal.jsx
 * ============================================
 * 
 * A confirmation dialog that appears before logout.
 * Uses global AuthContext to manage visibility and logic.
 */

import { useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { HiOutlineArrowRightOnRectangle } from 'react-icons/hi2';

const LogoutModal = () => {
  const { isLogoutModalOpen, closeLogoutModal, logout } = useAuth();
  const navigate = useNavigate();
  const modalRef = useRef(null);

  // Close on ESC key press
  useEffect(() => {
    const handleEsc = (event) => {
      if (event.key === 'Escape') closeLogoutModal();
    };
    
    if (isLogoutModalOpen) {
      window.addEventListener('keydown', handleEsc);
      // Prevent scrolling when modal is open
      document.body.style.overflow = 'hidden';
    }
    
    return () => {
      window.removeEventListener('keydown', handleEsc);
      document.body.style.overflow = 'unset';
    };
  }, [isLogoutModalOpen, closeLogoutModal]);

  // Handle click outside to close
  const handleOverlayClick = (e) => {
    if (modalRef.current && !modalRef.current.contains(e.target)) {
      closeLogoutModal();
    }
  };

  const handleConfirm = () => {
    logout();
    navigate('/login');
  };

  if (!isLogoutModalOpen) return null;

  return (
    <div className={`modal-overlay ${isLogoutModalOpen ? 'open' : ''}`} onClick={handleOverlayClick}>
      <div className="modal-content animate-fade-in" ref={modalRef} role="dialog" aria-modal="true">
        <div className="modal-header">
          <div className="modal-icon">
            <HiOutlineArrowRightOnRectangle />
          </div>
          <h2 className="modal-title">Logout</h2>
        </div>
        
        <div className="modal-body">
          <p className="modal-message">
            Are you sure you want to logout? You will need to login again to access your dashboard.
          </p>
        </div>
        
        <div className="modal-footer">
          <button 
            className="modal-btn-cancel" 
            onClick={closeLogoutModal}
            id="logout-cancel-btn"
          >
            Cancel
          </button>
          <button 
            className="modal-btn-confirm" 
            onClick={handleConfirm}
            id="logout-confirm-btn"
          >
            Confirm Logout
          </button>
        </div>
      </div>
    </div>
  );
};

export default LogoutModal;
