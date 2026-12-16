//@ts-check
'use strict';

const path = require('path');
const webpack = require('webpack');

/** @typedef {import('webpack').Configuration} WebpackConfig **/
/** @param {boolean} cssSourceMaps @returns {WebpackConfig} */
const common = cssSourceMaps => ({
    module: {
        rules: [
            {
                test: /\.tsx?$/,
                use: 'ts-loader',
                exclude: /node_modules/
            },
            {
                test: /\.m?js/,
                resolve: {
                    fullySpecified: false
                }
            },
            {
                test: /\.css$/i,
                use: [
                    "style-loader",
                    {
                        loader: "css-loader",
                        // CSS loader embeds its source maps in the JavaScript bundle.
                        options: { sourceMap: cssSourceMaps }
                    },
                ],
            },
        ]
    },
    externals: {
        vscode: 'commonjs vscode'
    }
});

/** @type {WebpackConfig[]} */
const configurations = [
    {
        target: 'node',
        entry: {
            extension: './src/entry-points/desktop/extension.ts'
        },
        output: {
            filename: '[name].js',
            path: path.resolve(__dirname, 'dist', 'desktop'),
            libraryTarget: 'commonjs'
        },
        resolve: {
            extensions: ['.ts', '.js']
        }
    },
    {
        target: 'webworker',
        entry: {
            extension: './src/entry-points/browser/extension.ts'
        },
        output: {
            filename: '[name].js',
            path: path.resolve(__dirname, 'dist', 'browser'),
            libraryTarget: 'commonjs'
        },
        resolve: {
            extensions: ['.ts', '.js']
        }
    },
    {
        target: 'web',
        entry: {
            memory: './src/webview/memory-webview-view.tsx'
        },
        output: {
            filename: '[name].js',
            path: path.resolve(__dirname, 'dist', 'views')
        },
        resolve: {
            extensions: ['.tsx', '.ts', '.js'],
            fallback: {
                buffer: require.resolve('buffer')
            }
        },
        plugins: [
            new webpack.ProvidePlugin({
                Buffer: ['buffer', 'Buffer']
            })
        ]
    }
];

/**
 * @param {unknown} _env
 * @param {{ mode?: WebpackConfig['mode'] }} [argv]
 * @returns {WebpackConfig[]}
 */
module.exports = (_env, argv) => {
    const mode = argv?.mode ?? 'development';
    const development = mode === 'development';
    const devtool = development ? 'inline-source-map' : mode === 'production' && 'hidden-source-map';
    const commonConfig = common(development);
    return configurations.map(config => ({
        ...commonConfig,
        ...config,
        mode,
        devtool
    }));
};
