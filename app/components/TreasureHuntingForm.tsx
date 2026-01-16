"use client";

import React, { useState } from "react";
import {
    Box,
    Button,
    TextField,
    Typography,
    Paper,
    Alert,
    CircularProgress,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
} from "@mui/material";
import {
    treasureHuntingApi,
    TreasureHuntingRequest,
    PathStepDto,
} from "../services/api";

interface TreasureHuntingFormProps {
    onSuccess: () => void;
}

export default function TreasureHuntingForm({
    onSuccess,
}: TreasureHuntingFormProps) {
    const [n, setN] = useState<string>("3");
    const [m, setM] = useState<string>("3");
    const [p, setP] = useState<string>("3");
    const [matrix, setMatrix] = useState<string[][]>([]);
    const [result, setResult] = useState<number | null>(null);
    const [pathSteps, setPathSteps] = useState<PathStepDto[]>([]);
    const [error, setError] = useState<string>("");
    const [loading, setLoading] = useState(false);
    const [showMatrix, setShowMatrix] = useState(false);

    const initializeMatrix = () => {
        const rows = parseInt(n);
        const cols = parseInt(m);

        if (
            isNaN(rows) ||
            isNaN(cols) ||
            rows < 1 ||
            rows > 500 ||
            cols < 1 ||
            cols > 500
        ) {
            setError("N and M must be between 1 and 500");
            return;
        }

        const newMatrix = Array(rows)
            .fill(null)
            .map(() => Array(cols).fill("1"));
        setMatrix(newMatrix);
        setShowMatrix(true);
        setError("");
        setResult(null);
    };

    const handleMatrixChange = (row: number, col: number, value: string) => {
        const newMatrix = [...matrix];
        newMatrix[row][col] = value;
        setMatrix(newMatrix);
    };

    const validateMatrix = (): boolean => {
        const rows = parseInt(n);
        const cols = parseInt(m);
        const maxChest = parseInt(p);

        if (isNaN(rows) || isNaN(cols) || isNaN(maxChest)) {
            setError("Please enter valid numbers for N, M, and P");
            return false;
        }

        if (rows < 1 || rows > 500) {
            setError("N must be between 1 and 500");
            return false;
        }

        if (cols < 1 || cols > 500) {
            setError("M must be between 1 and 500");
            return false;
        }

        if (maxChest < 1 || maxChest > rows * cols) {
            setError("P must be between 1 and N * M");
            return false;
        }

        if (
            matrix.length !== rows ||
            matrix.some((row) => row.length !== cols)
        ) {
            setError("Matrix dimensions do not match N and M");
            return false;
        }

        let hasMaxChest = false;
        for (let i = 0; i < rows; i++) {
            for (let j = 0; j < cols; j++) {
                const val = parseInt(matrix[i][j]);
                if (isNaN(val) || val < 1 || val > maxChest) {
                    setError(
                        `All matrix values must be between 1 and ${maxChest}`
                    );
                    return false;
                }
                if (val === maxChest) {
                    hasMaxChest = true;
                }
            }
        }

        if (!hasMaxChest) {
            setError(
                `Matrix must contain at least one chest with number ${maxChest}`
            );
            return false;
        }

        return true;
    };

    const handleSubmit = async () => {
        if (!validateMatrix()) {
            return;
        }

        setLoading(true);
        setError("");

        try {
            const matrixNumbers = matrix.map((row) =>
                row.map((cell) => parseInt(cell))
            );

            const request: TreasureHuntingRequest = {
                n: parseInt(n),
                m: parseInt(m),
                p: parseInt(p),
                matrix: matrixNumbers,
            };

            const response = await treasureHuntingApi.create(request);

            if (response.success && response.data) {
                setResult(response.data.minimumFuel);
                setPathSteps(response.data.pathSteps || []);
                onSuccess();
            } else {
                setError(
                    response.message || "Failed to calculate minimum fuel"
                );
            }
        } catch (err: unknown) {
            const error = err as {
                response?: { data?: { message?: string } };
                message?: string;
            };
            setError(
                error.response?.data?.message ||
                    error.message ||
                    "An error occurred"
            );
        } finally {
            setLoading(false);
        }
    };

    const handleReset = () => {
        setN("3");
        setM("3");
        setP("3");
        setMatrix([]);
        setResult(null);
        setPathSteps([]);
        setError("");
        setShowMatrix(false);
    };

    return (
        <Paper elevation={3} sx={{ p: 4, maxWidth: 1200, mx: "auto" }}>
            <Typography
                variant="h4"
                gutterBottom
                sx={{ mb: 3, fontWeight: "bold", color: "primary.main" }}
            >
                Treasure Hunting Calculator
            </Typography>

            <Box
                sx={{
                    display: "flex",
                    flexDirection: { xs: "column", md: "row" },
                    gap: 3,
                }}
            >
                <Box sx={{ flex: 1 }}>
                    <TextField
                        fullWidth
                        label="N (Rows)"
                        type="number"
                        value={n}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                            setN(e.target.value)
                        }
                        inputProps={{ min: 1, max: 500 }}
                        helperText="Number of rows (1-500)"
                    />
                </Box>
                <Box sx={{ flex: 1 }}>
                    <TextField
                        fullWidth
                        label="M (Columns)"
                        type="number"
                        value={m}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                            setM(e.target.value)
                        }
                        inputProps={{ min: 1, max: 500 }}
                        helperText="Number of columns (1-500)"
                    />
                </Box>
                <Box sx={{ flex: 1 }}>
                    <TextField
                        fullWidth
                        label="P (Max Chest Number)"
                        type="number"
                        value={p}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                            setP(e.target.value)
                        }
                        inputProps={{ min: 1 }}
                        helperText="Maximum chest number"
                    />
                </Box>
            </Box>

            <Box sx={{ mt: 3, display: "flex", gap: 2 }}>
                <Button
                    variant="contained"
                    onClick={initializeMatrix}
                    disabled={loading}
                >
                    Initialize Matrix
                </Button>
                <Button
                    variant="outlined"
                    onClick={handleReset}
                    disabled={loading}
                >
                    Reset
                </Button>
            </Box>

            {showMatrix && matrix.length > 0 && (
                <Box sx={{ mt: 4 }}>
                    <Typography variant="h6" gutterBottom>
                        Matrix Input (Enter chest numbers)
                    </Typography>
                    <TableContainer
                        component={Paper}
                        variant="outlined"
                        sx={{ maxHeight: 500, overflow: "auto" }}
                    >
                        <Table size="small" stickyHeader>
                            <TableHead>
                                <TableRow>
                                    <TableCell
                                        sx={{
                                            fontWeight: "bold",
                                            bgcolor: "grey.100",
                                        }}
                                    >
                                        Row/Col
                                    </TableCell>
                                    {Array.from(
                                        { length: matrix[0]?.length || 0 },
                                        (_, i) => (
                                            <TableCell
                                                key={i}
                                                align="center"
                                                sx={{
                                                    fontWeight: "bold",
                                                    bgcolor: "grey.100",
                                                }}
                                            >
                                                {i + 1}
                                            </TableCell>
                                        )
                                    )}
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {matrix.map((row, rowIndex) => (
                                    <TableRow key={rowIndex}>
                                        <TableCell
                                            sx={{
                                                fontWeight: "bold",
                                                bgcolor: "grey.50",
                                            }}
                                        >
                                            {rowIndex + 1}
                                        </TableCell>
                                        {row.map((cell, colIndex) => (
                                            <TableCell
                                                key={colIndex}
                                                padding="none"
                                            >
                                                <TextField
                                                    size="small"
                                                    type="number"
                                                    value={cell}
                                                    onChange={(
                                                        e: React.ChangeEvent<HTMLInputElement>
                                                    ) =>
                                                        handleMatrixChange(
                                                            rowIndex,
                                                            colIndex,
                                                            e.target.value
                                                        )
                                                    }
                                                    inputProps={{
                                                        min: 1,
                                                        max: parseInt(p),
                                                        style: {
                                                            textAlign: "center",
                                                        },
                                                    }}
                                                    sx={{
                                                        width: 70,
                                                        "& .MuiOutlinedInput-root":
                                                            {
                                                                "& fieldset": {
                                                                    border: "none",
                                                                },
                                                            },
                                                    }}
                                                />
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>

                    <Box sx={{ mt: 3 }}>
                        <Button
                            variant="contained"
                            color="primary"
                            size="large"
                            onClick={handleSubmit}
                            disabled={loading}
                            startIcon={
                                loading ? <CircularProgress size={20} /> : null
                            }
                        >
                            {loading
                                ? "Calculating..."
                                : "Calculate Minimum Fuel"}
                        </Button>
                    </Box>
                </Box>
            )}

            {error && (
                <Alert severity="error" sx={{ mt: 3 }}>
                    {error}
                </Alert>
            )}

            {result !== null && (
                <Box sx={{ mt: 3 }}>
                    <Alert severity="success">
                        <Typography variant="h6">
                            Minimum Fuel Required:{" "}
                            <strong>{result.toFixed(5)}</strong>
                        </Typography>
                    </Alert>

                    {pathSteps.length > 0 && (
                        <Paper elevation={2} sx={{ mt: 2, p: 3 }}>
                            <Typography variant="h6" gutterBottom>
                                Optimal Path
                            </Typography>
                            <TableContainer>
                                <Table size="small">
                                    <TableHead>
                                        <TableRow>
                                            <TableCell>
                                                <strong>Step</strong>
                                            </TableCell>
                                            <TableCell>
                                                <strong>Chest #</strong>
                                            </TableCell>
                                            <TableCell>
                                                <strong>
                                                    Position (Row, Col)
                                                </strong>
                                            </TableCell>
                                            <TableCell align="right">
                                                <strong>Fuel Used</strong>
                                            </TableCell>
                                            <TableCell align="right">
                                                <strong>Total Fuel</strong>
                                            </TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {pathSteps.map((step, index) => (
                                            <TableRow
                                                key={index}
                                                sx={{
                                                    bgcolor:
                                                        step.chestNumber === 0
                                                            ? "action.hover"
                                                            : step.chestNumber ===
                                                              parseInt(p)
                                                            ? "success.light"
                                                            : "inherit",
                                                }}
                                            >
                                                <TableCell>{index}</TableCell>
                                                <TableCell>
                                                    {step.chestNumber === 0
                                                        ? "Start"
                                                        : step.chestNumber ===
                                                          parseInt(p)
                                                        ? `${step.chestNumber}`
                                                        : step.chestNumber}
                                                </TableCell>
                                                <TableCell>
                                                    ({step.row}, {step.col})
                                                </TableCell>
                                                <TableCell align="right">
                                                    {step.fuelUsed.toFixed(5)}
                                                </TableCell>
                                                <TableCell align="right">
                                                    <strong>
                                                        {step.totalFuel.toFixed(
                                                            5
                                                        )}
                                                    </strong>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </Paper>
                    )}
                </Box>
            )}
        </Paper>
    );
}
