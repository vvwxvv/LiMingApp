import React, { useContext } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  Box,
  Typography,
  List,
  ListItem,
  ListItemText,
  Divider,
} from "@mui/material";
import { Warning as WarningIcon, Info as InfoIcon, Save as SaveIcon } from "@mui/icons-material";
import { motion, AnimatePresence } from "framer-motion";
import useFont from "@/hooks/useFont";
import { LanguageContext } from "@/components/contexts/LanguageContext";
/* ---------------------------------------------------------------------------
 * Visual constants for BatchDialog. Edit these to restyle every confirmation
 * dialog in the batch-edit screens; BatchDialog itself holds layout only.
 *   1. TYPE_DEFAULTS      icon per dialog type (delete / save / info / warning)
 *   2. DIALOG_VARIANTS    open / close motion of the paper
 *   3. BACKDROP_VARIANTS  fade of the dimmed layer
 *   4. ICON_VARIANTS      pop-in of the icon tile
 *   5. CONTENT_VARIANTS   fade-up of title, body and list
 *   6. SIZES              font sizes
 *   7. ICON_TILE_SX / BUTTON_SX  box styles
 * ------------------------------------------------------------------------- */

const TYPE_DEFAULTS = {
  delete: { icon: <WarningIcon sx={{ color: "var(--color-fg)", fontSize: "var(--icon-xl)" }} /> },
  save: { icon: <SaveIcon sx={{ color: "var(--color-fg)", fontSize: "var(--icon-xl)" }} /> },
  info: { icon: <InfoIcon sx={{ color: "var(--color-fg)", fontSize: "var(--icon-xl)" }} /> },
  warning: { icon: <WarningIcon sx={{ color: "var(--color-fg)", fontSize: "var(--icon-xl)" }} /> },
};

const DIALOG_VARIANTS = {
  hidden: { opacity: 0, scale: 0.9, y: 20 },
  visible: { opacity: 1, scale: 1, y: 0, transition: { type: "spring", stiffness: 400, damping: 25 } },
  exit: { opacity: 0, scale: 0.9, y: -20, transition: { duration: 0.15 } },
};

const BACKDROP_VARIANTS = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  exit: { opacity: 0 },
};

const ICON_VARIANTS = {
  hidden: { scale: 0, rotate: -90 },
  visible: { scale: 1, rotate: 0, transition: { type: "spring", stiffness: 600, damping: 20, delay: 0.1 } },
};

const CONTENT_VARIANTS = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: { delay: 0.2, duration: 0.3 } },
};

const SIZES = {
  title: "18px",
  body: "12px",
  listHeader: "12px",
  row: "14px",
  button: "12px",
};

const ICON_TILE_SX = {
  width: "48px",
  height: "48px",
  border: "2px solid var(--border-light)",
  borderRadius: "8px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  background: "var(--color-bg)",
};

const BUTTON_SX = (loading, fontFamily, fontStyle) => ({
  backgroundColor: "var(--color-bg)",
  border: "2px solid var(--border-light)",
  color: "var(--color-fg)",
  fontFamily,
  fontWeight: 500,
  borderRadius: "8px",
  minWidth: "120px",
  padding: "10px 24px",
  cursor: loading ? "not-allowed" : "pointer",
  opacity: loading ? 0.6 : 1,
  transition: "all 0.2s",
  fontSize: SIZES.button,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: "8px",
  ...fontStyle,
});

const hoverOn = (loading) => (e) => {
  if (!loading) e.currentTarget.style.backgroundColor = "var(--interactive-background-hover)";
};

const hoverOff = (e) => {
  e.currentTarget.style.backgroundColor = "var(--color-bg)";
};

/* MUI hands the dialog a few props that must never reach the DOM. */
const MotionDiv = React.forwardRef(function MotionDiv(props, ref) {
  const { transitionDuration, ...rest } = props;
  return <motion.div ref={ref} {...rest} />;
});

function filterDialogProps(props) {
  const { transitionDuration, DialogComponent, ...rest } = props;
  return rest;
}

/**
 * BatchDialog — the one confirmation dialog for every batch-edit screen.
 *
 * Layout only; colours, motion and sizes live in styles/batchDialogStyles.
 *
 * @param {object}   props
 * @param {boolean}  props.open
 * @param {Function} props.onClose
 * @param {Function} props.onConfirm
 * @param {string}   props.title
 * @param {string}   props.type          delete | save | info | warning (icon default)
 * @param {ReactNode} props.icon         overrides the icon from type
 * @param {ReactNode} props.content      body text/element (alias: message)
 * @param {Array}    props.rowsData      rows listed under the body
 * @param {string}   props.listLabel     heading above the row list
 * @param {Function} props.renderRow     (row, index, rowsData, labelFontStyle, getLabel, isCn)
 */
export default function BatchDialog({
  open,
  onClose,
  onConfirm,
  title = "Confirm Action",
  icon,
  type = "info",
  content,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  confirmIcon,
  isLoading = false,
  loading = false,
  loadingId,
  itemId,
  children,
  maxWidth = "sm",
  fullWidth = true,
  disableBackdropClick = false,
  disableEscapeKeyDown = false,
  rowsData = [],
  listLabel,
  getLabel = (k) => k,
  labelFontStyle = {},
  renderRow,
  ...props
}) {
  const { style: fontStyle, contentFontFamily, buttonFontFamily } = useFont();
  const isCn = Boolean(useContext(LanguageContext)?.isCn);
  const iconElement = icon || (TYPE_DEFAULTS[type] || TYPE_DEFAULTS.info).icon;
  const body = content ?? message;
  const showLoading = Boolean(isLoading || loading || (loadingId && loadingId === itemId));
  const showList = Array.isArray(rowsData) && rowsData.length > 0;

  const handleClose = (event, reason) => {
    if (reason === "backdropClick" && disableBackdropClick) return;
    if (reason === "escapeKeyDown" && disableEscapeKeyDown) return;
    onClose(event);
  };

  const defaultRenderRow = (row, index) => (
    <React.Fragment key={row.id || index}>
      <ListItem sx={{ py: 1.5, px: 0 }}>
        <ListItemText
          primary={
            <Typography variant="body2" sx={{ fontWeight: 600, fontSize: SIZES.row, color: "var(--color-fg)", ...labelFontStyle, ...fontStyle }}>
              {row.title || row.id || getLabel("untitled")}
            </Typography>
          }
          secondary={
            row.type || row.year || row.venue ? (
              <Typography variant="caption" sx={{ color: "var(--color-fg)", fontSize: SIZES.body, ...labelFontStyle, ...fontStyle }}>
                {row.type && `${getLabel("type")}: ${row.type}`}
                {row.year && ` • ${getLabel("year")}: ${row.year}`}
                {row.venue && ` • ${getLabel("venue")}: ${row.venue}`}
              </Typography>
            ) : null
          }
        />
      </ListItem>
      {index < rowsData.length - 1 && <Divider sx={{ borderColor: "var(--border-light)" }} />}
    </React.Fragment>
  );

  return (
    <AnimatePresence>
      {open && (
        <Dialog
          open={open}
          onClose={handleClose}
          PaperComponent={MotionDiv}
          PaperProps={{
            component: motion.div,
            variants: DIALOG_VARIANTS,
            initial: "hidden",
            animate: "visible",
            exit: "exit",
            style: {
              background: "var(--color-bg)",
              backdropFilter: "blur(18px)",
              border: "2px solid var(--border-light)",
              borderRadius: "16px",
              boxShadow: "var(--shadow-dialog)",
              overflow: "hidden",
              position: "relative",
              minWidth: "420px",
              maxWidth: "500px",
            },
          }}
          BackdropComponent={MotionDiv}
          BackdropProps={{
            variants: BACKDROP_VARIANTS,
            initial: "hidden",
            animate: "visible",
            exit: "exit",
            style: { background: "var(--scrim-dialog)", backdropFilter: "blur(8px)" },
          }}
          maxWidth={maxWidth}
          fullWidth={fullWidth}
          {...filterDialogProps(props)}
        >
          <DialogTitle
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              color: "var(--color-fg)",
              fontWeight: 600,
              fontSize: SIZES.title,
              fontFamily: contentFontFamily,
              padding: "24px 24px 20px 24px",
              letterSpacing: "0.01em",
              ...fontStyle,
            }}
          >
            {iconElement && (
              <motion.div variants={ICON_VARIANTS} initial="hidden" animate="visible" style={{ display: "flex", justifyContent: "center", alignItems: "center", marginBottom: 12 }}>
                <Box sx={ICON_TILE_SX}>{iconElement}</Box>
              </motion.div>
            )}
            <motion.span variants={CONTENT_VARIANTS} initial="hidden" animate="visible" style={{ textAlign: "center", width: "100%" }}>
              {title}
            </motion.span>
          </DialogTitle>

          <DialogContent sx={{ padding: "0 24px 20px 24px", color: "var(--color-fg)", fontFamily: contentFontFamily }}>
            <motion.div variants={CONTENT_VARIANTS} initial="hidden" animate="visible">
              <Typography sx={{ fontSize: SIZES.body, lineHeight: 1.6, fontWeight: 400, color: "var(--color-fg)", textAlign: "center", mb: showList ? 2 : 0, ...fontStyle, ...labelFontStyle }}>
                {body}
                {children}
              </Typography>
              {showList && (
                <Box sx={{ p: 2.5, bgcolor: "var(--color-bg)", borderRadius: "8px", maxHeight: 300, overflow: "auto", border: "2px dashed var(--border-light)" }}>
                  <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600, fontSize: SIZES.listHeader, color: "var(--color-fg)", ...fontStyle, ...labelFontStyle }}>
                    {listLabel || getLabel("selected_records")}: {rowsData.length}
                  </Typography>
                  <List dense sx={{ "& .MuiListItem-root": { color: "var(--color-fg)" } }}>
                    {rowsData.map((row, index) =>
                      renderRow
                        ? renderRow(row, index, rowsData, labelFontStyle, getLabel, isCn)
                        : defaultRenderRow(row, index)
                    )}
                  </List>
                </Box>
              )}
            </motion.div>
          </DialogContent>

          <DialogActions
            sx={{
              padding: "16px 24px 24px 24px",
              gap: 2,
              justifyContent: "center",
              background: "var(--color-bg)",
              borderBottomLeftRadius: "16px",
              borderBottomRightRadius: "16px",
            }}
          >
            <button type="button" onClick={onClose} disabled={showLoading} style={BUTTON_SX(showLoading, buttonFontFamily, fontStyle)} onMouseEnter={hoverOn(showLoading)} onMouseLeave={hoverOff}>
              {cancelLabel}
            </button>
            <button type="button" onClick={onConfirm} disabled={showLoading} style={BUTTON_SX(showLoading, buttonFontFamily, fontStyle)} onMouseEnter={hoverOn(showLoading)} onMouseLeave={hoverOff}>
              {showLoading ? (
                <CircularProgress size={20} sx={{ color: "var(--color-fg)", opacity: 0.8 }} />
              ) : (
                <>
                  {confirmIcon && <Box sx={{ display: "flex", alignItems: "center" }}>{confirmIcon}</Box>}
                  {confirmLabel}
                </>
              )}
            </button>
          </DialogActions>
        </Dialog>
      )}
    </AnimatePresence>
  );
}
