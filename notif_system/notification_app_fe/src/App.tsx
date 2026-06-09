import React from "react";
import { CssBaseline, ThemeProvider, createTheme, Box } from "@mui/material";
import NotificationList from "./components/NotificationList";

const theme = createTheme({
  palette: {
    mode:    "light",
    primary: { main: "#1976d2" },
  },
  typography: {
    fontFamily: "Inter, -apple-system, Roboto, sans-serif",
  },
});

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ minHeight: "100vh", backgroundColor: "grey.100" }}>
        <NotificationList />
      </Box>
    </ThemeProvider>
  );
}