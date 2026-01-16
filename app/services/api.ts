import axios from "axios";

const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_URL || "https://localhost:7004/api";

export interface TreasureHuntingRequest {
    n: number;
    m: number;
    p: number;
    matrix: number[][];
}

export interface PathStepDto {
    chestNumber: number;
    row: number;
    col: number;
    fuelUsed: number;
    totalFuel: number;
}

export interface TreasureHuntingDto {
    id: string;
    n: number;
    m: number;
    p: number;
    matrix: number[][];
    minimumFuel: number;
    pathSteps?: PathStepDto[];
    createdAt: string;
}

export interface BaseResult<T> {
    isSuccess: boolean;
    code: number;
    message: string;
    data: T;
}

export interface PageResult<T> {
    items: T[];
    totalCount: number;
    pageNumber: number;
    pageSize: number;
}

export interface TreasureHuntingResponse {
    success: boolean;
    message: string;
    data: TreasureHuntingDto | null;
}

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        "Content-Type": "application/json",
    },
});

export const treasureHuntingApi = {
    create: async (
        request: TreasureHuntingRequest
    ): Promise<TreasureHuntingResponse> => {
        const response = await api.post<BaseResult<TreasureHuntingDto>>(
            "/TreasureHunting",
            request
        );
        return {
            success: response.data.isSuccess,
            message: response.data.message,
            data: response.data.data,
        };
    },

    getAll: async (
        page: number,
        pageSize: number
    ): Promise<PageResult<TreasureHuntingDto>> => {
        if (page <= 0) {
            page = 1;
        }
        if (pageSize <= 0) {
            pageSize = 10;
        }
        const response = await api.get<PageResult<TreasureHuntingDto>>(
            `/TreasureHunting?page=${page}&pageSize=${pageSize}`
        );
        return response.data;
    },

    getById: async (id: string): Promise<TreasureHuntingDto> => {
        const response = await api.get<BaseResult<TreasureHuntingDto>>(
            `/TreasureHunting/${id}`
        );
        return response.data.data;
    },
};
