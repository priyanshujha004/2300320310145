import React, { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Badge,
  Box,
  Button,
  CircularProgress,
  Divider,
  List,
  Paper,
  Skeleton,
  Tab,
  Tabs,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import NotificationsNoneIcon from "@mui/icons-material/NotificationsNone";
import DoneAllIcon           from "@mui/icons-material/DoneAll";
import RefreshIcon           from "@mui/icons-material/Refresh";
import NotificationItem          from "./NotificationItem";
import { useNotifications }      from "../hooks/useNotifications";
import { NotificationWithState } from "../types/notification.types";
import { Log }                   from "../../../logging_middleware/logger";

type TabValue = "all" | "unread" | "viewed";

const TABS: { value: TabValue; label: string }[] = [
  { value: "all",    label: "All"    },
  { value: "unread", label: "Unread" },
  { value: "viewed", label: "Viewed" },
];

function applyFilter(notifications: NotificationWithState[], tab: TabValue) {
  if (tab === "all")    return notifications;
  if (tab === "unread") return notifications.filter((n) => n.viewState === "unread");
  return notifications.filter((n) => n.viewState === "viewed");
}

const LoadingSkeleton = () => (
  <Box px={2} pt={1}>
    {[1, 2, 3, 4].map((i) => (
      <Box key={i} mb={2}>
        <Skeleton variant="text" width="50%" height={20} />
        <Skeleton variant="text" width="85%" height={16} />
        <Skeleton variant="text" width="30%" height={14} />
        <Divider sx={{ mt: 1 }} />
      </Box>
    ))}
  </Box>
);

const NotificationList: React.FC = () => {
  const theme    = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const [activeTab, setActiveTab] = useState<TabValue>("all");

  const {
    notifications,
    loading,
    error,
    unreadCount,
    refetch,
    markAsViewed,
    markAllRead,
  } = useNotifications();

  useEffect(() => {
    void Log("frontend", "info", "component", "NotificationList mounted");
  }, []);

  const handleTabChange = useCallback(
    (_: React.SyntheticEvent, val: TabValue) => {
      void Log("frontend", "info", "component", `Tab changed to: ${val}`);
      setActiveTab(val);
    },
    []
  );

  const filtered = applyFilter(notifications, activeTab);

  return (
    <Paper
      elevation={2}
      sx={{
        width:         "100%",
        maxWidth:      { xs: "100%", sm: 560, md: 640 },
        mx:            "auto",
        mt:            { xs: 0, sm: 4 },
        borderRadius:  { xs: 0, sm: 2 },
        overflow:      "hidden",
        display:       "flex",
        flexDirection: "column",
        minHeight:     { xs: "100vh", sm: "auto" },
      }}
    >
      {/* Header */}
      <Box
        sx={{
          px:             2,
          py:             1.5,
          display:        "flex",
          alignItems:     "center",
          justifyContent: "space-between",
          borderBottom:   `1px solid ${theme.palette.divider}`,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Badge badgeContent={unreadCount} color="primary" max={99}>
            <NotificationsNoneIcon color="action" />
          </Badge>
          <Typography variant="h6" fontWeight={600}>
            Notifications
          </Typography>
        </Box>

        <Box sx={{ display: "flex", gap: 1 }}>
          {unreadCount > 0 && (
            <Button
              size="small"
              startIcon={<DoneAllIcon />}
              onClick={markAllRead}
              variant="outlined"
            >
              {isMobile ? "Read all" : "Mark all read"}
            </Button>
          )}
          <Button
            size="small"
            startIcon={loading ? <CircularProgress size={14} /> : <RefreshIcon />}
            onClick={() => void refetch()}
            disabled={loading}
            variant="text"
          >
            {!isMobile && "Refresh"}
          </Button>
        </Box>
      </Box>

      {/* Tabs */}
      <Tabs
        value={activeTab}
        onChange={handleTabChange}
        variant="fullWidth"
        sx={{ borderBottom: `1px solid ${theme.palette.divider}` }}
      >
        {TABS.map(({ value, label }) => (
          <Tab
            key={value}
            value={value}
            label={
              value === "unread" && unreadCount > 0 ? (
                <Badge badgeContent={unreadCount} color="primary" max={99}>
                  <Box pr={1.5}>{label}</Box>
                </Badge>
              ) : label
            }
          />
        ))}
      </Tabs>

      {/* Body */}
      <Box sx={{ overflowY: "auto", flexGrow: 1 }}>
        {loading && <LoadingSkeleton />}

        {!loading && error && (
          <Alert
            severity="error"
            action={
              <Button color="inherit" size="small" onClick={() => void refetch()}>
                Retry
              </Button>
            }
            sx={{ m: 2 }}
          >
            {error}
          </Alert>
        )}

        {!loading && !error && filtered.length === 0 && (
          <Box
            sx={{
              display:        "flex",
              flexDirection:  "column",
              alignItems:     "center",
              justifyContent: "center",
              py:             8,
              gap:            1,
              color:          "text.disabled",
            }}
          >
            <NotificationsNoneIcon sx={{ fontSize: 48 }} />
            <Typography variant="body2">
              {activeTab === "unread" ? "No unread notifications" : "Nothing here yet"}
            </Typography>
          </Box>
        )}

        {!loading && !error && filtered.length > 0 && (
          <List disablePadding>
            {filtered.map((notif) => (
              <NotificationItem
                key={notif.ID}
                notification={notif}
                onMarkViewed={markAsViewed}
              />
            ))}
          </List>
        )}
      </Box>
    </Paper>
  );
};

export default NotificationList;