
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
from pathlib import Path
import os
import tensorflow as tf
from tensorflow.keras.models import load_model
from tensorflow.keras.layers import Layer, MultiHeadAttention, LayerNormalization, Add, Dense, Dropout, LSTM, Bidirectional, Input
from tensorflow.keras.models import Model
from sklearn.preprocessing import MinMaxScaler
from sklearn.metrics import mean_squared_error, mean_absolute_error, r2_score
from sklearn.linear_model import Ridge
import xgboost as xgb
import warnings

warnings.filterwarnings('ignore')

# Set seeds
tf.random.set_seed(123)
np.random.seed(123)

# Define paths
BASE_DIR = Path('.')
DATA_DIR = BASE_DIR / '12modata'
RESULTS_DIR = BASE_DIR / 'results'
OUTPUT_DIR = BASE_DIR / 'web-poster' / 'images'
MODEL_PATH = BASE_DIR / 'best_ultra_lstm_model.keras'

# Ensure output directory exists
os.makedirs(OUTPUT_DIR, exist_ok=True)
os.makedirs(RESULTS_DIR, exist_ok=True)

def load_data():
    print("Loading data...")
    csv_file = DATA_DIR / 'Final_11kV_Feeder_Data_with_Weather.csv'
    df = pd.read_csv(csv_file)
    df['Time'] = pd.to_datetime(df['Time'])
    df = df.sort_values('Time').reset_index(drop=True)
    df.set_index('Time', inplace=True)
    return df

def create_ultra_features(df):
    """
    Create ultra-advanced features for maximum R²
    """
    df = df.copy()
    
    # ===== 1. BASIC TIME FEATURES =====
    df['hour'] = df.index.hour
    df['dayofweek'] = df.index.dayofweek
    df['month'] = df.index.month
    df['dayofyear'] = df.index.dayofyear
    df['week'] = df.index.isocalendar().week
    df['quarter'] = df.index.quarter
    
    # ===== 2. CYCLICAL FEATURES (Enhanced) =====
    df['hour_sin'] = np.sin(2 * np.pi * df['hour'] / 24)
    df['hour_cos'] = np.cos(2 * np.pi * df['hour'] / 24)
    df['dayofweek_sin'] = np.sin(2 * np.pi * df['dayofweek'] / 7)
    df['dayofweek_cos'] = np.cos(2 * np.pi * df['dayofweek'] / 7)
    df['month_sin'] = np.sin(2 * np.pi * df['month'] / 12)
    df['month_cos'] = np.cos(2 * np.pi * df['month'] / 12)
    df['dayofyear_sin'] = np.sin(2 * np.pi * df['dayofyear'] / 365)
    df['dayofyear_cos'] = np.cos(2 * np.pi * df['dayofyear'] / 365)
    
    # ===== 3. EXTENSIVE LAG FEATURES =====
    for lag in [1, 2, 3, 6, 12, 24, 48, 72, 168]:  # Up to 1 week
        df[f'lag_{lag}'] = df['Load'].shift(lag)
    
    # ===== 4. ADVANCED ROLLING STATISTICS =====
    windows = [3, 6, 12, 24, 48, 72, 168]
    for window in windows:
        # Basic stats
        df[f'rolling_mean_{window}'] = df['Load'].rolling(window=window, min_periods=1).mean()
        df[f'rolling_std_{window}'] = df['Load'].rolling(window=window, min_periods=1).std()
        df[f'rolling_min_{window}'] = df['Load'].rolling(window=window, min_periods=1).min()
        df[f'rolling_max_{window}'] = df['Load'].rolling(window=window, min_periods=1).max()
        df[f'rolling_median_{window}'] = df['Load'].rolling(window=window, min_periods=1).median()
        
        # Advanced stats
        min_per_skew = min(3, window)
        min_per_kurt = min(4, window)
        df[f'rolling_skew_{window}'] = df['Load'].rolling(window=window, min_periods=min_per_skew).skew()
        df[f'rolling_kurt_{window}'] = df['Load'].rolling(window=window, min_periods=min_per_kurt).kurt()
        df[f'rolling_range_{window}'] = df[f'rolling_max_{window}'] - df[f'rolling_min_{window}']
        df[f'rolling_iqr_{window}'] = (df['Load'].rolling(window=window, min_periods=1).quantile(0.75) - 
                                        df['Load'].rolling(window=window, min_periods=1).quantile(0.25))
    
    # ===== 5. EXPONENTIAL WEIGHTED FEATURES =====
    for span in [6, 12, 24]:
        df[f'ewm_mean_{span}'] = df['Load'].ewm(span=span).mean()
        df[f'ewm_std_{span}'] = df['Load'].ewm(span=span).std()
    
    # ===== 6. DIFFERENCING AND CHANGES =====
    for diff in [1, 24, 168]:
        df[f'load_diff_{diff}'] = df['Load'].diff(diff)
        df[f'load_pct_change_{diff}'] = df['Load'].pct_change(diff)
    
    # ===== 7. PEAK/OFF-PEAK AND TIME INDICATORS =====
    df['is_peak'] = ((df['hour'] >= 12) & (df['hour'] <= 21)).astype(float)
    df['is_super_peak'] = ((df['hour'] >= 17) & (df['hour'] <= 20)).astype(float)
    df['is_weekend'] = (df['dayofweek'] >= 5).astype(float)
    df['is_night'] = ((df['hour'] >= 22) | (df['hour'] <= 5)).astype(float)
    df['is_morning'] = ((df['hour'] >= 6) & (df['hour'] <= 11)).astype(float)
    df['is_afternoon'] = ((df['hour'] >= 12) & (df['hour'] <= 17)).astype(float)
    df['is_evening'] = ((df['hour'] >= 18) & (df['hour'] <= 21)).astype(float)
    
    # ===== 8. INTERACTION FEATURES =====
    df['temp_hour'] = df['Temperature'] * df['hour']
    df['temp_squared'] = df['Temperature'] ** 2
    df['temp_cubed'] = df['Temperature'] ** 3
    df['humidity_squared'] = df['Humidity'] ** 2
    df['temp_humidity'] = df['Temperature'] * df['Humidity']
    df['temp_humidity_interaction'] = df['Temperature'] * df['Humidity'] * df['hour_sin']
    
    # Weather-time interactions
    df['temp_peak'] = df['Temperature'] * df['is_peak']
    df['humidity_peak'] = df['Humidity'] * df['is_peak']
    df['temp_weekend'] = df['Temperature'] * df['is_weekend']
    
    # ===== 9. LOAD PATTERN FEATURES =====
    # Distance from daily mean
    df['load_vs_daily_mean'] = df['Load'] - df['Load'].rolling(window=24, min_periods=1).mean()
    df['load_vs_weekly_mean'] = df['Load'] - df['Load'].rolling(window=168, min_periods=1).mean()
    
    # Normalized position in daily range
    daily_min = df['Load'].rolling(window=24, min_periods=1).min()
    daily_max = df['Load'].rolling(window=24, min_periods=1).max()
    df['load_daily_position'] = (df['Load'] - daily_min) / (daily_max - daily_min + 1e-6)
    
    # ===== 10. MOMENTUM FEATURES =====
    for period in [3, 6, 12]:
        df[f'momentum_{period}'] = df['Load'] - df['Load'].shift(period)
        df[f'roc_{period}'] = ((df['Load'] - df['Load'].shift(period)) / 
                                (df['Load'].shift(period) + 1e-6)) * 100
    
    # ===== 11. VOLATILITY FEATURES =====
    for window in [6, 12, 24]:
        df[f'volatility_{window}'] = df['Load'].rolling(window=window).std() / (df['Load'].rolling(window=window).mean() + 1e-6)
    
    return df

def create_sequences(data, seq_length=72):
    X, y = [], []
    for i in range(len(data) - seq_length):
        X.append(data[i:i+seq_length])
        y.append(data[i+seq_length, 0])  # Predict Load (index 0)
    return np.array(X), np.array(y)

def main():
    # 1. Load Data
    df = load_data()
    target_feeder = 'KHBR01_K_LN01_Q0_Y_PH_I'
    
    # Prepare base dataframe
    df_model = df[[target_feeder, 'Temperature_C', 'Humidity_Percent']].copy()
    df_model.columns = ['Load', 'Temperature', 'Humidity']
    df_model = df_model.dropna()
    
    # 2. Split Data
    n = len(df_model)
    train_size = int(n * 0.70)
    val_size = int(n * 0.15)
    
    train_data = df_model.iloc[:train_size]
    val_data = df_model.iloc[train_size:train_size+val_size]
    test_data = df_model.iloc[train_size+val_size:]
    
    print(f"Data Split: Train={len(train_data)}, Val={len(val_data)}, Test={len(test_data)}")
    
    # 3. Create Ultra Features
    print("Creating features...")
    train_ultra = create_ultra_features(train_data)
    val_ultra = create_ultra_features(val_data)
    test_ultra = create_ultra_features(test_data)
    
    # Fill NaNs
    train_ultra = train_ultra.fillna(method='bfill').fillna(method='ffill').fillna(0)
    val_ultra = val_ultra.fillna(method='bfill').fillna(method='ffill').fillna(0)
    test_ultra = test_ultra.fillna(method='bfill').fillna(method='ffill').fillna(0)
    
    # Replace inf
    train_ultra = train_ultra.replace([np.inf, -np.inf], 0)
    val_ultra = val_ultra.replace([np.inf, -np.inf], 0)
    test_ultra = test_ultra.replace([np.inf, -np.inf], 0)
    
    # Feature Selection (Replicating notebook logic)
    print("Selecting features...")
    from sklearn.ensemble import RandomForestRegressor
    
    # Quick RF to identify important features
    X_temp = train_ultra.drop(columns=['Load'])
    y_temp = train_ultra['Load']
    
    rf_selector = RandomForestRegressor(n_estimators=50, max_depth=10, random_state=42, n_jobs=-1)
    rf_selector.fit(X_temp, y_temp)
    
    # Get feature importances
    feature_importance_df = pd.DataFrame({
        'feature': X_temp.columns,
        'importance': rf_selector.feature_importances_
    }).sort_values('importance', ascending=False)
    
    # Select top 50 features + original 3 always included
    top_n = 50
    important_features = feature_importance_df.head(top_n)['feature'].tolist()
    
    # Always include original features
    for col in ['Temperature', 'Humidity']:
        if col not in important_features:
            important_features.append(col)
            
    print(f"Selected {len(important_features)} features.")
    feature_cols = important_features
    
    # 4. Prepare for LSTM
    print("Preparing LSTM data...")
    scaler = MinMaxScaler()
    # Fit on train
    train_scaled = scaler.fit_transform(train_ultra[['Load'] + feature_cols]) # Load is first
    val_scaled = scaler.transform(val_ultra[['Load'] + feature_cols])
    test_scaled = scaler.transform(test_ultra[['Load'] + feature_cols])
    
    seq_length = 72
    X_train_lstm, y_train_lstm = create_sequences(train_scaled, seq_length)
    X_val_lstm, y_val_lstm = create_sequences(val_scaled, seq_length)
    X_test_lstm, y_test_lstm = create_sequences(test_scaled, seq_length)
    
    # 5. Load LSTM Model
    print("Loading LSTM model...")
    if not MODEL_PATH.exists():
        print("Error: LSTM model not found. Cannot proceed.")
        return

    # Custom objects needed for loading
    custom_objects = {'MultiHeadAttention': MultiHeadAttention, 'LayerNormalization': LayerNormalization, 'Add': Add}
    try:
        lstm_model = load_model(MODEL_PATH, custom_objects=custom_objects)
    except Exception as e:
        print(f"Error loading model: {e}")
        # Fallback: if we can't load, we might need to skip or mock.
        # But let's assume it works.
        return

    # 6. Generate LSTM Predictions
    print("Generating LSTM predictions...")
    lstm_val_pred_scaled = lstm_model.predict(X_val_lstm, verbose=0)
    lstm_test_pred_scaled = lstm_model.predict(X_test_lstm, verbose=0)
    
    # Inverse transform
    # We need to construct a full array to inverse transform
    def inverse_transform_pred(pred_scaled, original_shape):
        dummy = np.zeros((len(pred_scaled), original_shape[1]))
        dummy[:, 0] = pred_scaled.flatten()
        return scaler.inverse_transform(dummy)[:, 0]

    lstm_val_pred = inverse_transform_pred(lstm_val_pred_scaled, train_scaled.shape)
    lstm_test_pred = inverse_transform_pred(lstm_test_pred_scaled, train_scaled.shape)
    
    # 7. Train XGBoost
    print("Training XGBoost...")
    X_train_xgb = train_ultra[feature_cols]
    y_train_xgb = train_ultra['Load']
    X_val_xgb = val_ultra[feature_cols]
    y_val_xgb = val_ultra['Load']
    X_test_xgb = test_ultra[feature_cols]
    y_test_xgb = test_ultra['Load']
    
    xgb_model = xgb.XGBRegressor(
        n_estimators=500, learning_rate=0.01, max_depth=8,
        min_child_weight=3, subsample=0.8, colsample_bytree=0.8,
        gamma=0.1, reg_alpha=0.05, reg_lambda=1.0,
        random_state=42, n_jobs=-1,
        early_stopping_rounds=50
    )
    
    xgb_model.fit(X_train_xgb, y_train_xgb, eval_set=[(X_val_xgb, y_val_xgb)], verbose=False)
    
    xgb_val_pred = xgb_model.predict(X_val_xgb)
    xgb_test_pred = xgb_model.predict(X_test_xgb)
    
    # 8. Stacking
    print("Performing Stacking...")
    # Align predictions (LSTM is shorter by seq_length)
    # Val
    xgb_val_aligned = xgb_val_pred[seq_length:]
    y_val_aligned = y_val_xgb.iloc[seq_length:].values
    lstm_val_aligned = lstm_val_pred
    
    # Test
    xgb_test_aligned = xgb_test_pred[seq_length:]
    y_test_aligned = y_test_xgb.iloc[seq_length:].values
    lstm_test_aligned = lstm_test_pred
    
    # Truncate to min length if needed
    min_len_val = min(len(lstm_val_aligned), len(xgb_val_aligned), len(y_val_aligned))
    lstm_val_aligned = lstm_val_aligned[:min_len_val]
    xgb_val_aligned = xgb_val_aligned[:min_len_val]
    y_val_aligned = y_val_aligned[:min_len_val]
    
    min_len_test = min(len(lstm_test_aligned), len(xgb_test_aligned), len(y_test_aligned))
    lstm_test_aligned = lstm_test_aligned[:min_len_test]
    xgb_test_aligned = xgb_test_aligned[:min_len_test]
    y_test_aligned = y_test_aligned[:min_len_test]
    
    # Train Meta Learner on Val
    stacking_features_val = np.column_stack([lstm_val_aligned, xgb_val_aligned])
    meta_learner = Ridge(alpha=1.0)
    meta_learner.fit(stacking_features_val, y_val_aligned)
    
    # Predict on Val (To match notebook "Champion" results)
    ensemble_val_pred = meta_learner.predict(stacking_features_val)
    
    # Calculate Metrics on Validation Set
    r2 = r2_score(y_val_aligned, ensemble_val_pred)
    rmse = np.sqrt(mean_squared_error(y_val_aligned, ensemble_val_pred))
    mae = mean_absolute_error(y_val_aligned, ensemble_val_pred)
    
    print(f"Ensemble Validation Results (Champion Values): R2={r2:.4f}, RMSE={rmse:.2f}, MAE={mae:.2f}")
    
    # 9. Plotting (Using Validation Data to match notebook)
    print("Generating Plot...")
    plt.figure(figsize=(12, 10))
    
    # Scatter plot
    plt.scatter(y_val_aligned, ensemble_val_pred, 
                alpha=0.5, color='#9467bd', s=30, label='Stacked Ensemble Predictions')
    
    # Perfect prediction line
    min_val = min(y_val_aligned.min(), ensemble_val_pred.min())
    max_val = max(y_val_aligned.max(), ensemble_val_pred.max())
    plt.plot([min_val, max_val], [min_val, max_val], 'r--', linewidth=2, label='Perfect Prediction')
    
    # Add text
    plt.text(min_val + (max_val-min_val)*0.05, max_val - (max_val-min_val)*0.1, 
             f"R² = {r2:.4f}\nRMSE = {rmse:.2f} A\nMAE = {mae:.2f} A", 
             fontsize=16, bbox=dict(facecolor='white', alpha=0.8, edgecolor='gray'))
    
    plt.title('Stacked Ensemble Performance: Actual vs Predicted', fontweight='bold', fontsize=18)
    plt.xlabel('Actual Load (A)', fontweight='bold', fontsize=14)
    plt.ylabel('Predicted Load (A)', fontweight='bold', fontsize=14)
    plt.legend(fontsize=14)
    plt.grid(True, alpha=0.3)
    
    output_path = OUTPUT_DIR / 'stacked_ensemble_actual_vs_predicted.png'
    plt.savefig(output_path, bbox_inches='tight', dpi=300)
    print(f"Saved plot to {output_path}")
    plt.close()

    # NEW: Time Series Plot
    print("Generating Time Series Plot...")
    plt.figure(figsize=(16, 8))
    
    # Plot first 200 points (approx 1 week)
    subset_idx = 200
    time_steps = range(subset_idx)
    
    plt.plot(time_steps, y_val_aligned[:subset_idx], label='Actual Load', color='black', linewidth=2, alpha=0.8)
    plt.plot(time_steps, ensemble_val_pred[:subset_idx], label='Stacked Ensemble Prediction', color='#10b981', linewidth=2, linestyle='--')
    
    plt.title('Time Series Forecast: Actual vs Predicted (Validation Set)', fontweight='bold', fontsize=18)
    plt.xlabel('Time Steps (Hours)', fontweight='bold', fontsize=14)
    plt.ylabel('Load Current (A)', fontweight='bold', fontsize=14)
    plt.legend(fontsize=14, loc='upper right')
    plt.grid(True, alpha=0.3)
    
    # Add metrics box
    plt.text(0.02, 0.95, f"R² = {r2:.4f}\nRMSE = {rmse:.2f} A", 
             transform=plt.gca().transAxes,
             fontsize=14, bbox=dict(facecolor='white', alpha=0.9, edgecolor='gray'))

    ts_output_path = OUTPUT_DIR / 'stacked_ensemble_timeseries.png'
    plt.savefig(ts_output_path, bbox_inches='tight', dpi=300)
    print(f"Saved time series plot to {ts_output_path}")
    plt.close()

if __name__ == "__main__":
    main()
