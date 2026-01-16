"use client";

import { useState } from "react";
import {
    Container,
    Box,
    ThemeProvider,
    createTheme,
    CssBaseline,
} from "@mui/material";
import TreasureHuntingForm from "./components/TreasureHuntingForm";
import TreasureHuntingHistory from "./components/TreasureHuntingHistory";

const theme = createTheme({
    palette: {
        primary: {
            main: "#1976d2",
        },
        secondary: {
            main: "#dc004e",
        },
    },
});

export default function Home() {
    const [refreshTrigger, setRefreshTrigger] = useState(0);

    const handleSuccess = () => {
        setRefreshTrigger((prev) => prev + 1);
    };

    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <Box sx={{ bgcolor: "#f5f5f5", minHeight: "100vh", py: 4 }}>
                <Container maxWidth="xl">
                    <TreasureHuntingForm onSuccess={handleSuccess} />
                    <TreasureHuntingHistory refreshTrigger={refreshTrigger} />
                </Container>
            </Box>
        </ThemeProvider>
    );
}
