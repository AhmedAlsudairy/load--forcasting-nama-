
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
from pathlib import Path
import os

# Set style for scientific publication
plt.style.use('seaborn-v0_8-whitegrid')
sns.set_context("paper", font_scale=1.5)  # Larger font for poster
plt.rcParams['font.family'] = 'sans-serif'
plt.rcParams['font.sans-serif'] = ['Arial', 'DejaVu Sans']
plt.rcParams['figure.figsize'] = (12, 8)
plt.rcParams['savefig.dpi'] = 300

# Define paths
BASE_DIR = Path('.')
DATA_DIR = BASE_DIR / '12modata'
RESULTS_DIR = BASE_DIR / 'results'
OUTPUT_DIR = BASE_DIR / 'web-poster' / 'images'

# Ensure output directory exists
os.makedirs(OUTPUT_DIR, exist_ok=True)

def load_data():
    print("Loading data...")
    csv_file = DATA_DIR / 'Final_11kV_Feeder_Data_with_Weather.csv'
    df = pd.read_csv(csv_file)
    df['Time'] = pd.to_datetime(df['Time'])
    df = df.sort_values('Time').reset_index(drop=True)
    df.set_index('Time', inplace=True)
    return df

def plot_figure_1(df):
    """
    Figure 1: Time series of Load, Temperature, and Humidity
    Filename: output load vs time temp vs time humditiy vs time.png
    """
    print("Generating Figure 1...")
    
    # Select target feeder (LN01)
    target_feeder = 'KHBR01_K_LN01_Q0_Y_PH_I'
    feeder_name = "LN01 Feeder"
    
    # Create figure with 3 subplots
    fig, axes = plt.subplots(3, 1, figsize=(16, 12), sharex=True)
    
    # Plot 1: Load
    axes[0].plot(df.index, df[target_feeder], color='#1f77b4', linewidth=1, alpha=0.8)
    axes[0].set_ylabel('Load Current (A)', fontweight='bold')
    axes[0].set_title(f'{feeder_name} Load Profile', fontweight='bold', fontsize=16)
    axes[0].grid(True, alpha=0.3)
    
    # Plot 2: Temperature
    axes[1].plot(df.index, df['Temperature_C'], color='#ff7f0e', linewidth=1, alpha=0.8)
    axes[1].set_ylabel('Temperature (°C)', fontweight='bold')
    axes[1].set_title('Ambient Temperature', fontweight='bold', fontsize=16)
    axes[1].grid(True, alpha=0.3)
    
    # Plot 3: Humidity
    axes[2].plot(df.index, df['Humidity_Percent'], color='#2ca02c', linewidth=1, alpha=0.8)
    axes[2].set_ylabel('Humidity (%)', fontweight='bold')
    axes[2].set_title('Relative Humidity', fontweight='bold', fontsize=16)
    axes[2].set_xlabel('Date', fontweight='bold')
    axes[2].grid(True, alpha=0.3)
    
    plt.tight_layout()
    output_path = OUTPUT_DIR / 'output load vs time temp vs time humditiy vs time.png'
    plt.savefig(output_path, bbox_inches='tight', dpi=300)
    print(f"Saved Figure 1 to {output_path}")
    plt.close()

def plot_figure_2(df):
    """
    Figure 2: Train, Validation, and Test data split
    Filename: data train test validation.png
    """
    print("Generating Figure 2...")
    
    target_feeder = 'KHBR01_K_LN01_Q0_Y_PH_I'
    data = df[target_feeder].dropna()
    
    # Calculate split indices
    n = len(data)
    train_size = int(n * 0.70)
    val_size = int(n * 0.15)
    
    train_data = data.iloc[:train_size]
    val_data = data.iloc[train_size:train_size+val_size]
    test_data = data.iloc[train_size+val_size:]
    
    plt.figure(figsize=(16, 8))
    
    plt.plot(train_data.index, train_data, label=f'Training Set (70%)', color='#1f77b4', alpha=0.8)
    plt.plot(val_data.index, val_data, label=f'Validation Set (15%)', color='#ff7f0e', alpha=0.8)
    plt.plot(test_data.index, test_data, label=f'Test Set (15%)', color='#2ca02c', alpha=0.8)
    
    plt.title('Data Splitting Strategy: Train (70%), Validation (15%), Test (15%)', fontweight='bold', fontsize=16)
    plt.xlabel('Date', fontweight='bold')
    plt.ylabel('Load Current (A)', fontweight='bold')
    plt.legend(loc='upper center', bbox_to_anchor=(0.5, -0.1), ncol=3, frameon=True, fontsize=14)
    plt.grid(True, alpha=0.3)
    
    plt.tight_layout()
    output_path = OUTPUT_DIR / 'data train test validation.png'
    plt.savefig(output_path, bbox_inches='tight', dpi=300)
    print(f"Saved Figure 2 to {output_path}")
    plt.close()

def plot_figure_3():
    """
    Figure 3: XGBoost before and after optimization (Actual vs Predicted Scatter)
    Filename: orginal vs enachnted xgbost.png
    """
    print("Generating Figure 3...")
    
    # Load predictions
    pred_file = RESULTS_DIR / 'LN01_XGBoost_Test_Predictions.csv'
    if not pred_file.exists():
        print(f"Warning: {pred_file} not found. Skipping Figure 3.")
        return
        
    df_pred = pd.read_csv(pred_file)
    
    # Create a scatter plot of Actual vs Predicted
    plt.figure(figsize=(12, 10))
    
    # Scatter plot
    plt.scatter(df_pred['Actual'], df_pred['Predicted'], 
                alpha=0.5, color='#2ca02c', s=30, label='Optimized XGBoost Predictions')
    
    # Perfect prediction line
    min_val = min(df_pred['Actual'].min(), df_pred['Predicted'].min())
    max_val = max(df_pred['Actual'].max(), df_pred['Predicted'].max())
    plt.plot([min_val, max_val], [min_val, max_val], 'r--', linewidth=2, label='Perfect Prediction (Ideal)')
    
    # Add text for metrics (from HTML)
    plt.text(min_val + (max_val-min_val)*0.05, max_val - (max_val-min_val)*0.1, 
             f"R² = 0.9907\nRMSE = 1.51 A\nMAE = 0.84 A", 
             fontsize=16, bbox=dict(facecolor='white', alpha=0.8, edgecolor='gray'))
    
    plt.title('Optimized XGBoost Performance: Actual vs Predicted', fontweight='bold', fontsize=18)
    plt.xlabel('Actual Load (A)', fontweight='bold', fontsize=14)
    plt.ylabel('Predicted Load (A)', fontweight='bold', fontsize=14)
    plt.legend(fontsize=14)
    plt.grid(True, alpha=0.3)
    
    plt.tight_layout()
    output_path = OUTPUT_DIR / 'orginal vs enachnted xgbost.png'
    plt.savefig(output_path, bbox_inches='tight', dpi=300)
    print(f"Saved Figure 3 to {output_path}")
    plt.close()

def plot_figure_4():
    """
    Figure 4: Original LSTM vs Ensemble approach
    Filename: orginal lstm vs ensemble aproach with xgbost.png
    """
    print("Generating Figure 4...")
    
    # Data from HTML content (Updated with latest results)
    models = ['Original LSTM', 'Optimized LSTM v2', 'XGBoost Ultra', 'Stacked Ensemble']
    rmse_values = [10.56, 9.22, 1.51, 1.09]
    r2_values = [52.96, 63.87, 99.07, 99.48]
    
    # Poster Theme Colors
    colors = ['#ef4444', '#f59e0b', '#0ea5e9', '#10b981'] # Red, Amber, Sky Blue, Emerald
    
    fig, ax1 = plt.subplots(figsize=(14, 9))
    
    # Bar Chart for RMSE
    bars = ax1.bar(models, rmse_values, color=colors, alpha=0.85, width=0.6, edgecolor='black', linewidth=1)
    
    # Add value labels on top of bars
    for bar in bars:
        height = bar.get_height()
        ax1.text(bar.get_x() + bar.get_width()/2., height + 0.2,
                 f'{height:.2f} A',
                 ha='center', va='bottom', fontweight='bold', fontsize=14, color='#374151')
    
    ax1.set_ylabel('Root Mean Squared Error (A)', fontweight='bold', fontsize=16, color='#374151')
    ax1.set_title('Model Evolution: RMSE Reduction & Accuracy Gain', fontweight='bold', fontsize=20, pad=20)
    ax1.grid(axis='y', alpha=0.2, linestyle='--')
    ax1.tick_params(axis='x', labelsize=14)
    ax1.tick_params(axis='y', labelsize=12)
    
    # Secondary Axis for R2
    ax2 = ax1.twinx()
    ax2.plot(models, r2_values, color='#6366f1', marker='o', linewidth=3, markersize=10, label='R² Accuracy (%)', linestyle='--')
    
    # Add R2 labels
    for i, r2 in enumerate(r2_values):
        ax2.text(i, r2 + 2, f'{r2:.2f}%', ha='center', va='bottom', fontweight='bold', fontsize=12, color='#6366f1')
        
    ax2.set_ylabel('R² Accuracy (%)', fontweight='bold', fontsize=16, color='#6366f1')
    ax2.set_ylim(40, 110)
    ax2.tick_params(axis='y', colors='#6366f1', labelsize=12)
    
    # Add improvement arrow
    start_x = bars[0].get_x() + bars[0].get_width()/2
    end_x = bars[3].get_x() + bars[3].get_width()/2
    
    # Annotation for Error Reduction
    ax1.annotate('89.7% Error Reduction', 
                 xy=(end_x, bars[3].get_height()), 
                 xytext=((start_x + end_x)/2, 8),
                 arrowprops=dict(arrowstyle='->', connectionstyle="arc3,rad=-0.2", color='#10b981', lw=2),
                 fontsize=14, fontweight='bold', ha='center', color='#047857',
                 bbox=dict(boxstyle="round,pad=0.3", fc="#ecfdf5", ec="#10b981", alpha=0.9))

    # Legend
    lines, labels = ax2.get_legend_handles_labels()
    ax2.legend(lines, labels, loc='upper center', fontsize=12)
    
    plt.tight_layout()
    output_path = OUTPUT_DIR / 'orginal lstm vs ensemble aproach with xgbost.png'
    plt.savefig(output_path, bbox_inches='tight', dpi=300)
    print(f"Saved Figure 4 to {output_path}")
    plt.close()

if __name__ == "__main__":
    try:
        df = load_data()
        plot_figure_1(df)
        plot_figure_2(df)
        plot_figure_3()
        plot_figure_4()
        print("\nAll plots generated successfully!")
    except Exception as e:
        print(f"\nError generating plots: {e}")
        import traceback
        traceback.print_exc()
