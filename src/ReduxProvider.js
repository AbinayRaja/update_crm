import React from 'react';
import {Provider} from 'react-redux';
import {store} from './redux/store';

export function withReduxProvider(Component) {
        return function Wrapper(props) {
                return (
                        <Provider store={store}>
                                <Component {...props} />
                        </Provider>
                );
        };
}
