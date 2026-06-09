import React, { useCallback } from "react";
import {
  Box,
  Chip,
  ListItem,
  ListItemButton,
  ListItemText,
  Typography,
} from "@mui/material";
import FiberManualRecordIcon from "@mui/icons-material/FiberManualRecord";
import { Log } from "../../../logging_middleware/logger";
import {
  NotificationWithState,
  NotificationType,
} from "../types/notification.types";

const TYPE_COLOR: Record<NotificationType, "error" | "warning" | "info"> = {
  Placement: "error",
  Result:    "warning",
  Event:     "info",
};

interface Props {
  notification: NotificationWithState;
  onMarkViewed: (id: string) => void;
}

const NotificationItem: React.FC<Props> = ({ notification, onMarkViewed }) => {
  const isUnread = notification.viewState === "unread";

  const handleClick = useCallback(() => {
    if (!isUnread) return;
    void Log(
      "frontend",
      "info",
      "component",
      `Notification opened — ID=${notification.ID} Type=${notification.Type}`
    );
    onMarkViewed(notification.ID);
  }, [isUnread, notification.ID, notification.Type, onMarkViewed]);

  return (
    <ListItem
      disablePadding
      divider
      sx={{
        backgroundColor: isUnread ? "action.hover" : "transparent",
        transition:      "background-color 0.2s ease",
      }}
    >
      <ListItemButton
        onClick={handleClick}
        alignItems="flex-start"
        sx={{ py: 1.5, px: 2 }}
      >
        {/* Unread dot */}
        <Box sx={{ display: "flex", alignItems: "center", mt: 0.6, mr: 1.5, minWidth: 12 }}>
          {isUnread && (
            <FiberManualRecordIcon
              sx={{ fontSize: 10, color: "primary.main" }}
              aria-label="unread indicator"
            />
          )}
        </Box>

        <ListItemText
          disableTypography
          primary={
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap", mb: 0.5 }}>
              <Typography
                variant="body1"
                fontWeight={isUnread ? 700 : 400}
                sx={{ flexGrow: 1 }}
              >
                {notification.Type}
              </Typography>
              <Chip
                label={notification.Type}
                size="small"
                color={TYPE_COLOR[notification.Type]}
                variant={isUnread ? "filled" : "outlined"}
                sx={{ fontSize: "0.7rem", height: 20 }}
              />
            </Box>
          }
          secondary={
            <Box>
              <Typography variant="body2" color="text.secondary">
                {notification.Message}
              </Typography>
              <Typography variant="caption" color="text.disabled" display="block" mt={0.5}>
                {new Date(notification.Timestamp).toLocaleString()}
              </Typography>
            </Box>
          }
        />
      </ListItemButton>
    </ListItem>
  );
};

export default React.memo(NotificationItem);