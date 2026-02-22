import { configureStore, createSlice } from '@reduxjs/toolkit';

const visualizationSlice = createSlice({
  name: 'visualization',
  initialState: {
    selectedCommunities: [],
    brushedData: [],
    hoveredCommunity: null,
    data: [],
    loading: true,
    error: null
  },
  reducers: {
    setData: (state, action) => {
      state.data = action.payload;
      state.loading = false;
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
      state.loading = false;
    },
    setBrushedData: (state, action) => {
      state.brushedData = action.payload;
      state.selectedCommunities = action.payload.map(d => d.communityname);
    },
    setSelectedCommunities: (state, action) => {
      state.selectedCommunities = action.payload;
      state.brushedData = state.data.filter(d => action.payload.includes(d.communityname));
    },
    setHoveredCommunity: (state, action) => {
      state.hoveredCommunity = action.payload;
    },
    clearSelection: (state) => {
      state.selectedCommunities = [];
      state.brushedData = [];
      state.hoveredCommunity = null;
    }
  }
});

export const { 
  setData, 
  setLoading, 
  setError, 
  setBrushedData, 
  setSelectedCommunities, 
  setHoveredCommunity, 
  clearSelection 
} = visualizationSlice.actions;

export const store = configureStore({
  reducer: {
    visualization: visualizationSlice.reducer
  }
});
