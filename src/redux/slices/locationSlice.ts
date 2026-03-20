import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface LocationState {
  currentLocation: string;
  availableLocations: string[];
  isModalOpen: boolean;
}

const initialState: LocationState = {
  currentLocation: 'Select Location',
  availableLocations: [
    'Patia, Bhubaneswar',
    'Saheed Nagar, Bhubaneswar',
    'Khandagiri, Bhubaneswar',
    'Nayapalli, Bhubaneswar',
    'Jayadev Vihar, Bhubaneswar',
    'Old Town, Bhubaneswar',
    'Unit 9, Bhubaneswar',
    'VSS Nagar, Bhubaneswar',
    'Chandrasekharpur, Bhubaneswar'
  ],
  isModalOpen: false,
};

const locationSlice = createSlice({
  name: 'location',
  initialState,
  reducers: {
    setLocation: (state, action: PayloadAction<string>) => {
      state.currentLocation = action.payload;
      state.isModalOpen = false;
      // Persist to local storage
      localStorage.setItem('userLocation', action.payload);
    },
    toggleModal: (state) => {
      state.isModalOpen = !state.isModalOpen;
    },
    setModalOpen: (state, action: PayloadAction<boolean>) => {
      state.isModalOpen = action.payload;
    },
    initializeLocation: (state) => {
      const saved = localStorage.getItem('userLocation');
      if (saved) {
        state.currentLocation = saved;
      }
    }
  },
});

export const { setLocation, toggleModal, setModalOpen, initializeLocation } = locationSlice.actions;
export default locationSlice.reducer;
