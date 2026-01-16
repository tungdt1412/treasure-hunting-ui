"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
    Box,
    Typography,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Chip,
    CircularProgress,
    Alert,
    IconButton,
    Collapse,
    TablePagination,
} from "@mui/material";
import { KeyboardArrowDown, KeyboardArrowUp } from "@mui/icons-material";
import {
    PageResult,
    treasureHuntingApi,
    TreasureHuntingDto,
} from "../services/api";

interface HistoryRowProps {
    record: TreasureHuntingDto;
}

function HistoryRow({ record }: HistoryRowProps) {
    const [open, setOpen] = useState(false);

    return (
        <>
            <TableRow sx={{ "& > *": { borderBottom: "unset" } }}>
                <TableCell>
                    <IconButton size="small" onClick={() => setOpen(!open)}>
                        {open ? <KeyboardArrowUp /> : <KeyboardArrowDown />}
                    </IconButton>
                </TableCell>
                <TableCell>
                    <Chip
                        label={`${record.n} × ${record.m}`}
                        color="primary"
                        size="small"
                    />
                </TableCell>
                <TableCell align="center">{record.p}</TableCell>
                <TableCell align="center">
                    <Typography
                        variant="body1"
                        fontWeight="bold"
                        color="success.main"
                    >
                        {record.minimumFuel.toFixed(5)}
                    </Typography>
                </TableCell>
                <TableCell>
                    {new Date(record.createdAt).toLocaleString()}
                </TableCell>
            </TableRow>
            <TableRow>
                <TableCell
                    style={{ paddingBottom: 0, paddingTop: 0 }}
                    colSpan={5}
                >
                    <Collapse in={open} timeout="auto" unmountOnExit>
                        <Box sx={{ margin: 2 }}>
                            {record.pathSteps &&
                                record.pathSteps.length > 0 && (
                                    <Box sx={{ mb: 3 }}>
                                        <Typography
                                            variant="h6"
                                            gutterBottom
                                            component="div"
                                        >
                                            Optimal Path
                                        </Typography>
                                        <TableContainer
                                            component={Paper}
                                            variant="outlined"
                                            sx={{ mb: 2 }}
                                        >
                                            <Table size="small">
                                                <TableHead>
                                                    <TableRow>
                                                        <TableCell>
                                                            <strong>
                                                                Step
                                                            </strong>
                                                        </TableCell>
                                                        <TableCell>
                                                            <strong>
                                                                Chest #
                                                            </strong>
                                                        </TableCell>
                                                        <TableCell>
                                                            <strong>
                                                                Position (Row,
                                                                Col)
                                                            </strong>
                                                        </TableCell>
                                                        <TableCell align="right">
                                                            <strong>
                                                                Fuel Used
                                                            </strong>
                                                        </TableCell>
                                                        <TableCell align="right">
                                                            <strong>
                                                                Total Fuel
                                                            </strong>
                                                        </TableCell>
                                                    </TableRow>
                                                </TableHead>
                                                <TableBody>
                                                    {record.pathSteps.map(
                                                        (step, index) => (
                                                            <TableRow
                                                                key={index}
                                                                sx={{
                                                                    bgcolor:
                                                                        step.chestNumber ===
                                                                        0
                                                                            ? "action.hover"
                                                                            : step.chestNumber ===
                                                                              record.p
                                                                            ? "success.light"
                                                                            : "inherit",
                                                                }}
                                                            >
                                                                <TableCell>
                                                                    {index}
                                                                </TableCell>
                                                                <TableCell>
                                                                    {step.chestNumber ===
                                                                    0
                                                                        ? "Start"
                                                                        : step.chestNumber ===
                                                                          record.p
                                                                        ? `${step.chestNumber}`
                                                                        : step.chestNumber}
                                                                </TableCell>
                                                                <TableCell>
                                                                    ({step.row},{" "}
                                                                    {step.col})
                                                                </TableCell>
                                                                <TableCell align="right">
                                                                    {step.fuelUsed.toFixed(
                                                                        5
                                                                    )}
                                                                </TableCell>
                                                                <TableCell align="right">
                                                                    <strong>
                                                                        {step.totalFuel.toFixed(
                                                                            5
                                                                        )}
                                                                    </strong>
                                                                </TableCell>
                                                            </TableRow>
                                                        )
                                                    )}
                                                </TableBody>
                                            </Table>
                                        </TableContainer>
                                    </Box>
                                )}

                            <Typography
                                variant="h6"
                                gutterBottom
                                component="div"
                            >
                                Matrix Details
                            </Typography>
                            <TableContainer
                                component={Paper}
                                variant="outlined"
                                sx={{ maxWidth: 600 }}
                            >
                                <Table size="small">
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
                                                { length: record.m },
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
                                        {record.matrix.map((row, rowIndex) => (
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
                                                        align="center"
                                                    >
                                                        <Chip
                                                            label={cell}
                                                            size="small"
                                                            color={
                                                                cell ===
                                                                record.p
                                                                    ? "success"
                                                                    : "default"
                                                            }
                                                        />
                                                    </TableCell>
                                                ))}
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </Box>
                    </Collapse>
                </TableCell>
            </TableRow>
        </>
    );
}

interface TreasureHuntingHistoryProps {
    refreshTrigger: number;
}

export default function TreasureHuntingHistory({
    refreshTrigger,
}: TreasureHuntingHistoryProps) {
    const [data, setData] = useState<PageResult<TreasureHuntingDto>>({
        items: [],
        totalCount: 0,
        pageNumber: 1,
        pageSize: 10,
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string>("");
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    const fetchRecords = useCallback(async () => {
        try {
            setLoading(true);
            setError("");
            const data = await treasureHuntingApi.getAll(page, pageSize);
            setData(data);
        } catch (err: unknown) {
            if (err instanceof Error) {
                setError(err.message);
            } else {
                setError("Failed to fetch records");
            }
        } finally {
            setLoading(false);
        }
    }, [page, pageSize]);

    useEffect(() => {
        fetchRecords();
    }, [refreshTrigger, fetchRecords]);

    const handleChangePage = (event: unknown, newPage: number) => {
        setPage(newPage + 1);
    };

    const handleChangeRowsPerPage = (
        event: React.ChangeEvent<HTMLInputElement>
    ) => {
        setPageSize(parseInt(event.target.value, 10));
        setPage(1);
    };

    if (loading) {
        return (
            <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
                <CircularProgress />
            </Box>
        );
    }

    if (error) {
        return (
            <Alert severity="error" sx={{ mt: 2 }}>
                {error}
            </Alert>
        );
    }

    if (data.items.length === 0) {
        return (
            <Paper elevation={3} sx={{ p: 4, mt: 4 }}>
                <Typography variant="h5" gutterBottom>
                    History
                </Typography>
                <Alert severity="info">
                    No records found. Create your first treasure hunting
                    calculation above!
                </Alert>
            </Paper>
        );
    }

    return (
        <Paper elevation={3} sx={{ p: 4, mt: 4 }}>
            <Typography
                variant="h5"
                gutterBottom
                sx={{ mb: 3, fontWeight: "bold" }}
            >
                Calculation History ({data.totalCount})
            </Typography>

            <TableContainer>
                <Table>
                    <TableHead>
                        <TableRow sx={{ bgcolor: "primary.main" }}>
                            <TableCell sx={{ color: "white" }} />
                            <TableCell
                                sx={{ color: "white", fontWeight: "bold" }}
                            >
                                Dimensions
                            </TableCell>
                            <TableCell
                                sx={{ color: "white", fontWeight: "bold" }}
                                align="center"
                            >
                                Max Chest (P)
                            </TableCell>
                            <TableCell
                                sx={{ color: "white", fontWeight: "bold" }}
                                align="center"
                            >
                                Minimum Fuel
                            </TableCell>
                            <TableCell
                                sx={{ color: "white", fontWeight: "bold" }}
                            >
                                Created At
                            </TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {data.items.map((record) => (
                            <HistoryRow key={record.id} record={record} />
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>

            <TablePagination
                component="div"
                count={data.totalCount}
                page={page - 1}
                onPageChange={handleChangePage}
                rowsPerPage={pageSize}
                onRowsPerPageChange={handleChangeRowsPerPage}
                rowsPerPageOptions={[5, 10, 25, 50, 100]}
                labelDisplayedRows={({ from, to, count }) =>
                    `${from}-${to} of ${
                        count !== -1 ? count : `more than ${to}`
                    }`
                }
            />
        </Paper>
    );
}
