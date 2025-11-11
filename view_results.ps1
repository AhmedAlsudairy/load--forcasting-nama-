# Al Humbar PSS Analysis Results Viewer
# This script helps open and view the generated analysis results

Write-Host "=================================================="
Write-Host "AL HUMBAR PSS 11kV FEEDER ANALYSIS RESULTS VIEWER" 
Write-Host "=================================================="

# Define paths
$ResultsPath = Join-Path $PSScriptRoot "comprehensive_results"
$ReadmePath = Join-Path $ResultsPath "README.md"
$VisualizationsPath = Join-Path $ResultsPath "visualizations"
$ReportsPath = Join-Path $ResultsPath "analysis_reports"

Write-Host "`n📁 Results Location: $ResultsPath"

# Check if results exist
if (-not (Test-Path $ResultsPath)) {
    Write-Host "❌ Results folder not found! Please run comprehensive_results_extractor.py first."
    exit 1
}

# Display summary
Write-Host "`n📊 SUMMARY OF GENERATED RESULTS:"
Write-Host "================================"

# Count files
$visualizationCount = (Get-ChildItem $VisualizationsPath -Filter "*.png").Count
$datasetCount = (Get-ChildItem (Join-Path $ResultsPath "processed_data") -Filter "*.csv").Count
$reportCount = (Get-ChildItem $ReportsPath -Filter "*.html").Count

Write-Host "📈 Visualizations: $visualizationCount PNG files"
Write-Host "💾 Processed Datasets: $datasetCount CSV files"  
Write-Host "📋 Analysis Reports: $reportCount HTML files"

Write-Host "`n🎯 WHAT WOULD YOU LIKE TO VIEW?"
Write-Host "1. Open README.md (Complete documentation)"
Write-Host "2. View all visualizations folder"
Write-Host "3. Open analysis reports folder"
Write-Host "4. View processed data folder"
Write-Host "5. Open entire results folder"
Write-Host "6. List all visualization files"
Write-Host "0. Exit"

Write-Host "`nEnter your choice (0-6): " -NoNewline
$choice = Read-Host

switch ($choice) {
    "1" {
        Write-Host "`n📖 Opening README.md..."
        Start-Process notepad.exe $ReadmePath
    }
    "2" {
        Write-Host "`n📊 Opening visualizations folder..."
        Start-Process explorer.exe $VisualizationsPath
    }
    "3" {
        Write-Host "`n📋 Opening analysis reports folder..."
        Start-Process explorer.exe $ReportsPath
    }
    "4" {
        Write-Host "`n💾 Opening processed data folder..."
        Start-Process explorer.exe (Join-Path $ResultsPath "processed_data")
    }
    "5" {
        Write-Host "`n📁 Opening entire results folder..."
        Start-Process explorer.exe $ResultsPath
    }
    "6" {
        Write-Host "`n📊 VISUALIZATION FILES:"
        Write-Host "======================="
        Get-ChildItem $VisualizationsPath -Filter "*.png" | ForEach-Object {
            Write-Host "  📈 $($_.Name)"
        }
        Write-Host "`nPress any key to continue..."
        $null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
    }
    "0" {
        Write-Host "`n👋 Goodbye!"
        exit 0
    }
    default {
        Write-Host "`n❌ Invalid choice. Opening results folder by default..."
        Start-Process explorer.exe $ResultsPath
    }
}

Write-Host "`n✅ Task completed successfully!"
Write-Host "`n💡 TIP: You can run this script anytime to quickly access your results."
Write-Host "📄 All results are saved in: $ResultsPath"