import React from 'react';
import { DeviceContext } from '@/components/contexts/DeviceContext';
import useFont from '@/hooks/useFont';

export default function ManagerDeleteDialog({
  open = false,
  onClose = () => {},
  onConfirm = () => {},
  title = "Confirm Delete",
  content = "",
  confirmText = "Delete",
  cancelText = "Cancel",
  loading = false
}) {
  
  const { isMobile } = React.useContext(DeviceContext);
  const { contentFontFamily, contentTitleFontFamily, buttonFontFamily } = useFont();

  const handleConfirm = () => {
    onConfirm();
  };

  const handleCancel = () => {
    onClose();
  };

  if (!open) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={handleCancel}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'var(--fg-45)',
          backdropFilter: 'blur(8px)',
          zIndex: 10000,
          display: 'flex',
          alignItems: isMobile ? 'flex-start' : 'center',
          justifyContent: 'center',
          paddingTop: isMobile ? 'calc(10%)' : 'calc(15%)'
        }}
      >
        {/* Modal */}
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            backgroundColor: 'var(--color-bg)',
            backdropFilter: 'blur(10px)',
            borderRadius: '18px',
            border: "1px solid var(--color-border)",
            width: isMobile ? '90vw' : '80vw',
            maxWidth: isMobile ? '450px' : '700px',
            minWidth: isMobile ? '400px' : '600px',
            maxHeight: isMobile ? '400px' : '600px',
            overflow: 'auto',
            display: 'flex',
            flexDirection: 'column'
          }}
        >
          {/* Header */}
          <div
            style={{
              backgroundColor: 'var(--color-bg)',
              borderBottom: "1px solid var(--color-border)",
              borderRadius: '18px 18px 0 0',
              padding: '24px 24px 16px 24px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              color: "var(--color-fg)",
              fontFamily: contentTitleFontFamily,
              fontSize: 'var(--font-size-lg)',
              fontWeight: 600
            }}
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="var(--color-fg)"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            {title}
          </div>

          {/* Body */}
          <div
            style={{
              backgroundColor: 'var(--color-bg)',
              color: "var(--color-fg)",
              fontFamily: contentFontFamily,
              fontSize: 'var(--font-size-base)',
              lineHeight: 1.5,
              padding: '20px 24px',
              flex: 1
            }}
          >
            {content}
          </div>

          {/* Footer */}
          <div
            style={{
              backgroundColor: 'var(--color-bg)',
              borderTop: "1px solid var(--color-border)",
              borderRadius: '0 0 18px 18px',
              padding: '16px 24px 24px 24px',
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '12px'
            }}
          >
            <button
              onClick={handleCancel}
              disabled={loading}
              style={{
                backgroundColor: 'var(--color-bg)',
                borderColor: "var(--color-border)",
                border: "1px solid var(--color-border)",
                color: "var(--color-fg)",
                fontFamily: buttonFontFamily,
                fontWeight: 500,
                borderRadius: '10px',
                minWidth: '100px',
                padding: '8px 16px',
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.6 : 1,
                transition: 'all 0.2s',
                fontSize: 'var(--font-size-base)'
              }}
              onMouseEnter={(e) => {
                if (!loading) {
                  e.target.style.backgroundColor = 'var(--surface-1)';
                }
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = 'var(--color-bg)';
              }}
            >
              {cancelText}
            </button>
            <button
              onClick={handleConfirm}
              disabled={loading}
              style={{
                backgroundColor: 'var(--color-bg)',
                borderColor: "var(--color-border)",
                border: "1px solid var(--color-border)",
                color: "var(--color-fg)",
                fontFamily: buttonFontFamily,
                fontWeight: 500,
                borderRadius: '10px',
                minWidth: '100px',
                padding: '8px 16px',
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.6 : 1,
                transition: 'all 0.2s',
                fontSize: 'var(--font-size-base)'
              }}
              onMouseEnter={(e) => {
                if (!loading) {
                  e.target.style.backgroundColor = 'var(--surface-1)';
                }
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = 'var(--color-bg)';
              }}
            >
              {loading ? 'Loading...' : confirmText}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}