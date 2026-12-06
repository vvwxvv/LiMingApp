"use client";
import React, { useContext, useCallback } from 'react';
import { Box, Typography } from '@mui/material';
import { AlertCircle, CheckCircle, Info, AlertTriangle } from "lucide-react";
import { LanguageContext } from '@/components/contexts/LanguageContext';
import useFont from '@/hooks/useFont';

// Styles read the token layer: one place defines a severity's tint and hairline.
const createStyles = (contentFontFamily) => ({
  container: {
    mb: 3,
  },
  baseAlert: {
    display: "flex",
    alignItems: "center",
    borderRadius: "var(--radius-8)",
    fontFamily: contentFontFamily,
    transition: "background-color var(--dur-fast) var(--ease-out-soft)",
    padding: "var(--space-3) var(--space-3)",
    color: "var(--color-fg)",
  },
  successAlert: {
    mb: 2,
    backgroundColor: "var(--tint-success)",
    border: "1px solid var(--line-success)",
    color: "var(--color-fg)",
    "&:hover": { backgroundColor: "var(--tint-success-strong)" },
  },
  errorAlert: {
    backgroundColor: "var(--tint-danger)",
    border: "1px solid var(--line-danger)",
    color: "var(--color-fg)",
    "&:hover": { backgroundColor: "var(--tint-danger-strong)" },
  },
  warningAlert: {
    backgroundColor: "var(--tint-warning)",
    border: "1px solid var(--line-warning)",
    color: "var(--color-fg)",
    "&:hover": { backgroundColor: "var(--tint-warning-strong)" },
  },
  infoAlert: {
    backgroundColor: "var(--tint-info)",
    border: "1px solid var(--line-info)",
    color: "var(--color-fg)",
    "&:hover": { backgroundColor: "var(--tint-info-strong)" },
  },
  alertTitle: {
    fontWeight: 600,
    fontSize: "var(--font-size-base)",
    lineHeight: 1.5,
    marginLeft: "var(--space-2)",
    color: "var(--color-fg)",
    fontFamily: contentFontFamily,
  },
});

const CONSTANTS = {
  severityTypes: {
    SUCCESS: 'success',
    ERROR: 'error',
    WARNING: 'warning',
    INFO: 'info',
  },
};

/**
 * FormAlert Component
 */
const FormAlert = ({
  successMessage,
  errorMessage,
  warningMessage,
  infoMessage,
  autoHide = false,
  autoHideDelay = 5000,
  onClose,
  showIcon = true,
  customStyles = {},
}) => {
  const { isCn } = useContext(LanguageContext);
  const { contentFontFamily } = useFont();

  const defaultMessages = {
    success: isCn ? '操作成功完成' : 'Operation completed successfully',
    error: isCn ? '发生了错误' : 'An error occurred',
    warning: isCn ? '警告：请检查相关信息' : 'Warning: Please review',
    info: isCn ? '提示信息' : 'Information',
  };

  const [visibleAlerts, setVisibleAlerts] = React.useState({
    success: !!successMessage,
    error: !!errorMessage,
    warning: !!warningMessage,
    info: !!infoMessage,
  });

  const handleClose = useCallback((alertType) => {
    setVisibleAlerts(prev => ({
      ...prev,
      [alertType]: false,
    }));

    if (onClose) {
      onClose(alertType);
    }
  }, [onClose]);

  React.useEffect(() => {
    if (!autoHide) return;

    const timers = [];

    Object.entries(visibleAlerts).forEach(([type, isVisible]) => {
      if (isVisible) {
        const timer = setTimeout(() => {
          handleClose(type);
        }, autoHideDelay);
        timers.push(timer);
      }
    });

    return () => {
      timers.forEach(timer => clearTimeout(timer));
    };
  }, [autoHide, autoHideDelay, visibleAlerts, handleClose]);

  const getAlertStyles = (severity) => {
    const styles = createStyles(contentFontFamily);
    const baseStyles = { ...styles.baseAlert };

    switch (severity) {
      case CONSTANTS.severityTypes.SUCCESS:
        return { ...baseStyles, ...styles.successAlert, ...customStyles.success };
      case CONSTANTS.severityTypes.ERROR:
        return { ...baseStyles, ...styles.errorAlert, ...customStyles.error };
      case CONSTANTS.severityTypes.WARNING:
        return { ...baseStyles, ...styles.warningAlert, ...customStyles.warning };
      case CONSTANTS.severityTypes.INFO:
        return { ...baseStyles, ...styles.infoAlert, ...customStyles.info };
      default:
        return baseStyles;
    }
  };

  const getIcon = (severity) => {
    switch (severity) {
      case CONSTANTS.severityTypes.SUCCESS:
        return <CheckCircle size={20} />;
      case CONSTANTS.severityTypes.ERROR:
        return <AlertCircle size={20} />;
      case CONSTANTS.severityTypes.WARNING:
        return <AlertTriangle size={20} />;
      case CONSTANTS.severityTypes.INFO:
        return <Info size={20} />;
      default:
        return null;
    }
  };

  const renderAlert = (messageProp, severity, isVisible) => {
    if (!isVisible) return null;

    const message = messageProp || defaultMessages[severity];

    return (
      <Box
        sx={getAlertStyles(severity)}
        role="alert"
        aria-live="polite"
      >
        {showIcon && getIcon(severity)}
        <Typography sx={{ ...createStyles(contentFontFamily).alertTitle, ...customStyles.title }}>
          {message}
        </Typography>
      </Box>
    );
  };

  const hasVisibleAlerts = Object.values(visibleAlerts).some(Boolean) &&
    (successMessage || errorMessage || warningMessage || infoMessage);

  if (!hasVisibleAlerts) return null;

  return (
    <Box sx={{ ...createStyles(contentFontFamily).container, ...customStyles.container }} role="region" aria-label="Form alerts">
      {renderAlert(successMessage, CONSTANTS.severityTypes.SUCCESS, visibleAlerts.success)}
      {renderAlert(errorMessage, CONSTANTS.severityTypes.ERROR, visibleAlerts.error)}
      {renderAlert(warningMessage, CONSTANTS.severityTypes.WARNING, visibleAlerts.warning)}
      {renderAlert(infoMessage, CONSTANTS.severityTypes.INFO, visibleAlerts.info)}
    </Box>
  );
};

export default FormAlert;
