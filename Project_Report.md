Abstract
The rapid expansion of power distribution networks in the Sultanate of Oman has intensified the need for precise assessment of Extremely Low Frequency (ELF) electric and magnetic fields (EMF) to ensure public safety and regulatory compliance [1][5]. While traditional assessment methods rely on static measurements and conservative clearance estimates [2][3], this project proposes a novel, data-driven approach for 11 kV and 33 kV distribution lines.Comprehensive field campaigns were conducted using high-precision NARDA EHP-50F analyzers [17] to generate a robust dataset capturing field intensities alongside Oman-specific environmental variables, including temperature and humidity.
 This data drives the development of a Weighted Ensemble Machine Learning Framework [26], which integrates the predictive strengths of Random Forest [19], XGBoost [20], LightGBM [21], Support Vector Regression (SVR) [22], and Deep Neural Networks (DNN) [23]. 
Unlike single-model approaches [6], this ensemble technique minimizes predictive variance and quantifies uncertainty. The study aims to achieve a prediction accuracy of R² > 0.90 and a Mean Absolute Percentage Error (MAPE) of < 10%, enabling the derivation of optimized, data-backed clearance distances. This framework provides utility operators and regulators with a scientifically grounded tool to balance infrastructure efficiency with strict adherence to ICNIRP [1] and Omani Electrical Standards (OES) [7] safety guidelines.

Table of Contents
Declaration:	2
Acknowledgements:	3
Abstract:	4
Abbreviations:	7
Chapter 1:	8
INTRODUCTION	8
1.0 Introduction:	9
1.1 Problem Statement:	9
1.2 Objectives:	10
1.3 Scopes and Limitations:	11
1.3.0 Scope of the Project:	11
1.3.1 Limitations of the Project:	11
1.4	Scope of Further Work:	12
Chapter 2:	13
LITERATURE REVIEW	13
2.0 Introduction and Rationale:	14
2.1 Empirical Evidence in Oman and Comparable Systems:	14
2.2 Standards and Regulatory Context:	15
2.3 Deterministic Modeling Approaches: Strengths and Limitations:	15
2.4 Data-Driven and Hybrid Modeling: Emerging Directions:	16
2.5 Measurement Protocols and Instrumentation Considerations:	19
2.6 Critical Analysis and Identified Gaps:	20
2.7 Implications for a Measurement–Modeling Framework in Oman:	20
2.8 Synthesis and Outlook:	21
Chapter 3:	24
METHODOLOGY	24
3.0 flow chart:	25
3.1 Introduction:	26
3.2	Observation / Preliminary Study:	26
3.3	Design and System Development:	26
3.4	Tools and Equipment:	27
3.5 Measurement Procedures:	27
Method 1: Measurements Directly Beneath the Power Transmission Line	27
Method 2: Measurements Parallel to the Power Transmission Line	28
3.6 Data Preprocessing and Feature Engineering for 11kV/33kV Omani Data:	29
3.6.1 Feature Selection for 11kV/33kV Omani Networks:	29
3.6.2 Data Cleaning and Integration for Omani Measurements:	31
3.7 Dataset Splitting for 11kV/33kV Analysis	32
3.8 Machine Learning Model Development for 11kV/33kV EMF Prediction	32
3.8.1 Model Architecture Overview	32
3.8.2 Individual Model Specifications	33
3.8.3 Training and Validation Process	34
3.8.3.1 Training Procedure	34
3.8.3.2 Performance Metrics	34
3.8.3.3 Model Evaluation and Selection	34
3.9 Ensemble Framework for EMF Prediction in 11kV/33kV Networks	35
3.9.1 Ensemble Learning Fundamentals	35
3.9.2 Ensemble Architecture for Omani EMF Prediction	35
3.9.3 Ensemble Strategy and Aggregation Methods	36
3.9.4 Model Diversity and Complementarity	36
3.9.5 Ensemble Training and Validation	36
3.9.6 Uncertainty Quantification in Ensemble Predictions	37
3.9.5 Benefits for Omani Distribution Networks	37
3.9.8 Implementation	37
3.10 Summary:	38
References:	46
References for Figures:	48


List of Figures and Tables:

No table of figures entries found.

Table 1 Summary Table: Ideas, Results, Strengths, Weaknesses, and Gaps	22

Abbreviations:

IF: Intermediate Frequency.
RF: Radio Frequency.
EMF: Electric and Magnetic Fields. 
ELF: Extremely Low Frequency.
IEEE: Institute of Electrical and Electronics Engineers.
WHO: World Health Organization.
SVM: Support Vector Machine.
RNN: Recurrent Neural Network.
ICNIRP: International Commission on Non-Ionizing Radiation Protection.
ML: Machine Learning.
HV: High voltage. 
OES: Oman Electrical Standards.
APSR: Authority for Public Services Regulation. 
RF: Random Forest.
FE: Finite Element. 
BE: Boundary Element. 
EHP-50F: NARDA EHP-50F Spectrum Analyzer. 
NBM-550: NARDA NBM-550 Broadband Field Meter. 
GA: Genetic Algorithm. 
PSO: Particle Swarm Optimization.
OETC: Oman Electricity Transmission Company. 
PPE: Personal Protective Equipment. 
GPS: Global Positioning System.
PSO: Particle Swarm Optimization.
R²: Coefficient of Determination.
RMSE: Root Mean Square Error.
SVR: Support Vector Regression.
MAE: Mean Absolute Error.
MAPE: Mean Absolute Percentage Error.
KV: Kilovolt.
µT: Microtesla.
V/m: Volt per meter. 

Chapter 1:
INTRODUCTION

1.0 Introduction:

The increasing demand for electrical power has led to the expansion of power distribution networks, raising concerns about human exposure to electric and magnetic fields (EMF) [14]. Ensuring safety while maintaining operational efficiency in these networks requires accurate assessment and prediction of field intensities at various distances and voltage levels [1].

Traditional methods for evaluating EMF exposure often rely on static measurements and empirical estimations, which may lack precision and adaptability to different environmental conditions [3][9]. In recent years, with rapid urban development and growing reliance on electrically powered infrastructure, understanding the behavior of EMFs in diverse operational contexts has become a critical research priority [4][10]. Furthermore, existing clearance distance guidelines are often based on generalized assumptions rather than data-driven insights, potentially leading to either excessive conservatism or inadequate safety provisions [5].

This highlights the need for a more advanced and predictive approach to EMF profiling in power distribution networks. While standard machine learning models have been explored [6], they often struggle to generalize across complex environmental variances. This research advances the field by implementing a Weighted Ensemble Machine Learning Framework [26]. By integrating the strengths of Gradient Boosting algorithms (XGBoost [20], LightGBM [21]) with Deep Neural Networks [23] and Support Vector Regression [22], this study moves beyond simple monitoring to precise predictive analytics, offering a robust solution tailored to the specific environmental conditions of the Sultanate of Oman.

1.1	Problem Statement:

The expansion of electrical power transmission and distribution networks in the Sultanate of Oman has intensified concerns about human exposure to extremely low frequency (ELF) electromagnetic fields (EMF), particularly as urban development increasingly overlaps with high-voltage infrastructure [2][3]. Systematic assessment of electric and magnetic field intensities is essential for ensuring compliance with International Commission on Non-Ionizing Radiation Protection (ICNIRP) exposure guidelines [1] and protecting public health [14].

However, current methodologies face significant limitations:
•	Lack of Predictive Adaptability: Previous studies in Oman relied predominantly on static field measurements and empirical approximations [3][9]. These methods lack the predictive capability necessary for dynamic network planning and fail to account for temporal load variations.

•	Complexity of Environmental Interactions: Field intensities are influenced by high-dimensional, nonlinear relationships involving line geometry, loading conditions, and Oman-specific environmental factors. Traditional finite element modeling struggles to address these effectively in real-time [4].


•	Model Limitations: While basic Support Vector Machines (SVM) or Neural Networks have been used [6], single-model architectures often overfit or fail to capture the full variance of the data. There is a critical gap in the application of Ensemble Learning techniques that can aggregate diverse weak learners to quantify uncertainty and improve accuracy [26].

•	Optimization Trade-offs: Current clearance distances rely on conservative engineering margins rather than data-driven optimization. This leads to inefficient land utilization or potentially inadequate safety provisions [5][7].
Therefore, this research addresses the critical need for an advanced multimodal Weighted Ensemble framework that integrates machine learning algorithms with real-world field measurements to achieve high-precision field intensity forecasting and clearance optimization [26].

1.2 Objectives:
The primary aim of this project is to develop a high-precision, data-driven framework for EMF assessment. The specific, measurable objectives are:
1.2.1 Conduct High-Fidelity Field Measurements
To execute a systematic measurement campaign at 11 kV and 33 kV distribution feeders using the NARDA EHP-50F Analyzer [17], capturing simultaneous Electric (V/m) and Magnetic (μT) field data at 1-meter, 5-meter, and 10-meter spatial intervals.

Measurable Target: Collect a comprehensive dataset covering diverse load conditions and environmental variables (temperature, humidity) to serve as the ground truth for model training [18].
1.2.2 Compliance Verification
To quantify the compliance of Omani distribution networks by comparing collected field samples against the ICNIRP 2010 reference levels [1] and Omani Electrical Standards (OES) [7][8].

Measurable Target: Identify and flag any zones where field intensity exceeds 80% of the ICNIRP reference level to recommend immediate mitigation.
1.2.3 Develop a Weighted Ensemble ML Model
To design and train a Weighted Ensemble Framework integrating Random Forest [19], XGBoost [20], LightGBM [21], SVR [22], and Deep Neural Networks [23] to predict EMF profiles.

Measurable Target: Achieve a prediction accuracy of R² > 0.90 and a Mean Absolute Percentage Error (MAPE) of < 10% on the held-out test set [26].
1.2.4 Optimize Clearance Distances
To utilize the validated ML model to determine optimal safety clearance distances that minimize land usage while maintaining safety margins.

Measurable Target: Propose specific clearance buffers (in meters) that satisfy safety standards with a quantified confidence interval provided by the ensemble uncertainty quantification [5].


1.3 Scopes and Limitations:

1.3.0 Scope of the Project:
•	Voltage Levels: The study is strictly restricted to 11 kV and 33 kV distribution feeders and substations in selected locations within the Sultanate of Oman [7].

•	Instrumentation: The project focuses on measuring EMF intensities using the calibrated NARDA EHP-50F analyzer [17] to ensure compliance with ICNIRP [1] and WHO guidelines [14].

•	Modeling Framework: A Weighted Ensemble Machine Learning approach will be implemented, utilizing Support Vector Regression (SVR) [22], Random Forest [19], XGBoost [20], LightGBM [21], and Deep Neural Networks [23] to predict EMF patterns.

•	Outcome: The project aims to propose a hybrid measurement–modeling framework that optimizes safety clearances and supports efficient infrastructure planning [5].
1.3.1 Limitations of the Project:
The following limitations have been identified in the study, which can serve as considerations for future enhancements:
•	 Voltage Restrictions: The study excludes high-voltage transmission systems (132 kV, 220 kV, and 400 kV) [11].

•	Geographical Constraints: Coverage is restricted to specific urban and peri-urban sites in Oman; findings may not be fully generalizable to regions with vastly different environmental topologies [9].

•	Data Availability: Real-time load data (SCADA) availability may vary; interpolation methods will be used where direct real-time load data is inaccessible.

•	Health Assessment: Health-related conclusions are strictly assessed against ICNIRP [1] and WHO [14] reference levels; no direct clinical or biomedical studies on human subjects are conducted.

1.4	Scope of Further Work: 

This research establishes a foundational framework for data-driven EMF assessment in Oman. Beyond the immediate objectives of measurement and modeling, the scope of further work includes:
•	Integration with Smart Grid and SCADA Systems: The proposed Weighted Ensemble Framework [26] offers high predictive precision that can be extended into real-time operational environments. Future iterations could integrate the ML models directly with utility SCADA systems for dynamic monitoring.

•	Evidence-Based Policy Revision: The study provides solid, empirical data regarding ELF electric and magnetic field strengths. If measured field strengths approach WHO/ICNIRP limits [1][14], the findings will serve as a critical evidence base for regulatory bodies (APSR) to review design standards [5].

•	Occupational Health and Public Awareness: The results will define the occupational safety scope, helping to develop targeted awareness programs and specific safety protocols for staff working in high-field zones, ensuring alignment with international safety standards [18].

•	National Capacity Building: A key scope is the development of local expertise by training Omani graduates in advanced high-voltage measurement techniques [17] and machine learning applications [23].

•	Environmental and Urban Planning Optimization: By using optimized clearance distances derived from the ensemble model, utilities can reduce unnecessary Right-of-Way (ROW) usage while strictly maintaining OES standards [7][8], aligning with Oman's Vision 2040 for sustainable infrastructure.

•	Integration of Load Forecasting Models: Future work will utilize the developed load forecasting models as auxiliary tools for the EMF prediction framework. Accurate load predictions will serve as critical inputs to estimate future EMF intensities, enabling proactive safety management.
