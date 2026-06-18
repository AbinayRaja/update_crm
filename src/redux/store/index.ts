import { applyMiddleware } from 'redux';
import { persistReducer, persistStore } from 'redux-persist';
import { legacy_createStore as createStore } from 'redux';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { thunk } from 'redux-thunk';
import rootReducer from '../reducers'; // Adjust path as needed

const persistConfig = {
  blacklist: ['form'],
  key: 'root',
  storage: AsyncStorage,
};

const persistedReducer = persistReducer(persistConfig, rootReducer);
const middleware = applyMiddleware(thunk);
const store = createStore(persistedReducer, middleware);
const persistor = persistStore(store);

export { store, persistor };
