import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
  getAuthErrorMessage,
  logInWithEmail,
  logInWithGoogle,
  logOutUser,
  signUpWithEmail,
  watchAuthState,
} from './authApi';

function authThunk(type, action) {
  return createAsyncThunk(type, async (payload, { dispatch, rejectWithValue }) => {
    try {
      const user = await action(payload);
      // Keep Redux in sync with later Firebase changes (token expiry, logout in another tab).
      watchAuthState((nextUser) => dispatch(authChanged(nextUser)));
      return user;
    } catch (error) {
      return rejectWithValue(getAuthErrorMessage(error));
    }
  });
}

export const signUp = authThunk('auth/signUp', signUpWithEmail);
export const logIn = authThunk('auth/logIn', logInWithEmail);
export const logInGoogle = authThunk('auth/logInGoogle', logInWithGoogle);

export const logOut = createAsyncThunk('auth/logOut', async (_, { rejectWithValue }) => {
  try {
    await logOutUser();
  } catch (error) {
    return rejectWithValue(getAuthErrorMessage(error));
  }
});

// status: "loading" (restoring a previous session) | "guest" | "authenticated"
export function createInitialAuthState(hasPreviousSession) {
  return { status: hasPreviousSession ? 'loading' : 'guest', user: null, error: null, isSubmitting: false };
}

const authSlice = createSlice({
  name: 'auth',
  initialState: createInitialAuthState(false),
  reducers: {
    authChanged(state, action) {
      state.user = action.payload;
      state.status = action.payload ? 'authenticated' : 'guest';
    },
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    for (const thunk of [signUp, logIn, logInGoogle]) {
      builder
        .addCase(thunk.pending, (state) => {
          state.isSubmitting = true;
          state.error = null;
        })
        .addCase(thunk.fulfilled, (state, action) => {
          state.isSubmitting = false;
          state.user = action.payload;
          state.status = 'authenticated';
        })
        .addCase(thunk.rejected, (state, action) => {
          state.isSubmitting = false;
          state.error = action.payload ?? 'Something went wrong. Please try again.';
        });
    }
    builder
      .addCase(logOut.fulfilled, (state) => {
        state.user = null;
        state.status = 'guest';
      })
      .addCase(logOut.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const { authChanged, clearAuthError } = authSlice.actions;
export default authSlice.reducer;

export const selectAuth = (state) => state.auth;
export const selectAuthStatus = (state) => state.auth.status;
export const selectUser = (state) => state.auth.user;
