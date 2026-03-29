import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const apiSlice = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({
    baseUrl: "http://localhost:3001/api",
  }),
  endpoints: (builder) => ({
    askAI: builder.mutation<any, { question: string }>({
      query: (body) => ({
        url: "/ask",
        method: "POST",
        body,
      }),
    }),
  }),
});

export const { useAskAIMutation } = apiSlice;