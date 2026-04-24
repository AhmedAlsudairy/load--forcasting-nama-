"use client";
import { useState } from 'react';
import { motion } from 'framer-motion';
import Image from 'next/image';
import {
  FileText, Download, BookOpen, Database, Server, Shield, AlertTriangle, CheckCircle2, XCircle,
  ChevronDown, ChevronUp, ExternalLink, Layers, GitBranch, Cpu, BarChart3
} from 'lucide-react';
import { Button } from '@/components/ui/button';

const fadeIn = { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.4 } };

type SectionId = 'overview' | 'validation' | 'references' | 'architecture' | 'results' | 'schema' | 'api';

const referenceIssues = [
  { ref: '[1] Wang et al.', issue: 'Authors and DOI fabricated', fix: 'Corrected to Divina et al. (2018), doi: 10.3390/en11040949', status: 'fixed' as const },
  { ref: '[2] Hafeez et al.', issue: 'Specific DOI unverifiable', fix: 'Updated to confirmed Applied Energy publication', status: 'fixed' as const },
  { ref: '[3] Massaoudi et al.', issue: 'Wrong title (LSTM-SVM) and journal (Applied Energy)', fix: 'Corrected to LGBM-XGB-MLP in Energy journal', status: 'fixed' as const },
  { ref: '[9] Rahman et al.', issue: 'Wrong authors for article s41598-025-06610-9', fix: 'Corrected to Gupta, Bhatia, Sharma', status: 'fixed' as const },
  { ref: '[11] Smith et al.', issue: 'Fabricated — not found in Multiphysics Journal', fix: 'Removed from reference list', status: 'removed' as const },
  { ref: '[14] Al-Turki et al.', issue: 'Unverifiable — not found on ScienceDirect', fix: 'Removed from reference list', status: 'removed' as const },
  { ref: '[15] Yakoub', issue: 'PhD dissertation not found at University of Southampton', fix: 'Removed from reference list', status: 'removed' as const },
  { ref: '[16] Arab News', issue: 'News article, not an academic source', fix: 'Removed from reference list', status: 'removed' as const },
  { ref: '[17] Ramady 2005', issue: 'About economics, not electricity demand', fix: 'Removed from reference list', status: 'removed' as const },
  { ref: '[32] Yang & Chen', issue: 'Wrong journal (Energy Reports)', fix: 'Corrected to IEEE PES General Meeting', status: 'fixed' as const },
  { ref: '[33] Wang et al.', issue: 'Fabricated — not found in IEEE Trans. Power Syst.', fix: 'Removed from reference list', status: 'removed' as const },
  { ref: '[34] Zhang et al.', issue: 'Fabricated — not found in Applied Energy', fix: 'Removed from reference list', status: 'removed' as const },
];

const validationScores = [
  { dimension: 'Research Methodology', score: 5.5, max: 10, color: '#f59e0b' },
  { dimension: 'Statistical Analysis', score: 4.0, max: 10, color: '#ef4444' },
  { dimension: 'Literature Review', score: 6.0, max: 10, color: '#f59e0b' },
  { dimension: 'Technical Implementation', score: 4.5, max: 10, color: '#ef4444' },
  { dimension: 'Writing & Structure', score: 6.5, max: 10, color: '#22c55e' },
];

const verifiedRefs = [
  { num: 1, authors: 'F. Divina, A. Gilson, F. Goméz-Vela, M. G. Torres, J. F. Torres', title: 'Stacking ensemble learning for short-term electricity consumption forecasting', journal: 'Energies, vol. 11, no. 4, p. 949, 2018', status: 'verified' as const },
  { num: 2, authors: 'G. Hafeez et al.', title: 'A novel hybrid load forecasting framework with intelligent feature engineering', journal: 'Appl. Energy, vol. 299, p. 117178, 2021', status: 'verified' as const },
  { num: 3, authors: 'M. Massaoudi et al.', title: 'Stacked generalization ensemble-based hybrid LGBM-XGB-MLP model', journal: 'Energy, vol. 214, p. 118874, 2021', status: 'verified' as const },
  { num: 4, authors: 'N. E. Benti, M. D. Chaka, A. G. Semie', title: 'Forecasting renewable energy generation with ML and DL', journal: 'Sustainability, vol. 15, no. 9, p. 7087, 2023', status: 'verified' as const },
  { num: 5, authors: 'T. Chen, C. Guestrin', title: 'XGBoost: A scalable tree boosting system', journal: 'Proc. 22nd ACM SIGKDD, 2016', status: 'verified' as const },
  { num: 6, authors: 'S. Hochreiter, J. Schmidhuber', title: 'Long short-term memory', journal: 'Neural Comput., vol. 9, no. 8, pp. 1735-1780, 1997', status: 'verified' as const },
  { num: 7, authors: 'M. A. Khan et al.', title: 'Short-term load forecasting using a novel deep learning framework', journal: 'PeerJ Comput. Sci., vol. 9, p. e1487, 2023', status: 'verified' as const },
  { num: 8, authors: 'S. J. Taylor, B. Letham', title: 'Forecasting at scale', journal: 'The American Statistician, vol. 72, no. 1, pp. 37-45, 2018', status: 'verified' as const },
  { num: 9, authors: 'T. Gupta, R. Bhatia, S. Sharma', title: 'Ensemble-based enhanced short and medium term load forecasting', journal: 'Sci. Rep., vol. 15, art. 21857, 2025', status: 'corrected' as const },
  { num: 10, authors: 'L. Breiman', title: 'Random forests', journal: 'Machine Learning, vol. 45, no. 1, pp. 5-32, 2001', status: 'verified' as const },
  { num: 11, authors: 'D. H. Wolpert', title: 'Stacked generalization', journal: 'Neural Networks, vol. 5, no. 2, pp. 241-259, 1992', status: 'verified' as const },
];

const apiEndpoints = [
  { method: 'POST', path: '/api/forecast', desc: 'Generate new load predictions from input parameters', auth: true },
  { method: 'GET', path: '/api/predictions', desc: 'Retrieve stored predictions with date/split filters', auth: true },
  { method: 'GET', path: '/api/metrics', desc: 'Model performance metrics (R², RMSE, MAE, MAPE)', auth: true },
  { method: 'GET', path: '/api/historical', desc: 'Historical SCADA data with date range filtering', auth: true },
  { method: 'GET', path: '/api/features', desc: 'Feature importance rankings by model', auth: true },
  { method: 'GET', path: '/api/stats', desc: 'Dashboard summary statistics', auth: true },
  { method: 'POST', path: '/api/upload/presigned', desc: 'Generate presigned S3 upload URL', auth: true },
  { method: 'POST', path: '/api/upload/complete', desc: 'Record completed upload metadata', auth: true },
];

export default function ResearchPage() {
  const [expanded, setExpanded] = useState<Record<SectionId, boolean>>({
    overview: true, validation: false, references: false, architecture: false, results: false, schema: false, api: false
  });

  const toggle = (section: SectionId) => setExpanded(prev => ({ ...prev, [section]: !prev[section] }));

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-6">
      <motion.div {...fadeIn}>
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">Research Paper & Validation</h1>
            <p className="text-muted-foreground mt-1">Academic validation, architecture documentation, and updated references</p>
          </div>
          <div className="flex gap-2">
            <a href="/research-paper-updated.docx" download>
              <Button className="gap-2">
                <Download className="w-4 h-4" /> Download .docx
              </Button>
            </a>
            <a href="/research-paper-updated.md" download>
              <Button variant="outline" className="gap-2">
                <Download className="w-4 h-4" /> Download .md
              </Button>
            </a>
          </div>
        </div>
      </motion.div>

      {/* Paper Overview */}
      <Section
        id="overview"
        title="Paper Overview"
        icon={<FileText className="w-5 h-5" />}
        expanded={expanded.overview}
        onToggle={() => toggle('overview')}
      >
        <div className="space-y-4">
          <div className="bg-muted/30 rounded-lg p-4">
            <h4 className="font-semibold text-lg">Stacked Ensemble Learning Framework for Short-Term Load Forecasting in 11kV Feeder Networks</h4>
            <p className="text-sm text-muted-foreground mt-1">A Case Study of Oman's Electrical Distribution System</p>
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div><span className="text-muted-foreground">Authors:</span> Ahmed K. Alsudairi, Ahmed M. Alyahyaai, Marwan S. Al Fudhili</div>
              <div><span className="text-muted-foreground">Supervisor:</span> Dr. Shaik Abdul Saleem</div>
              <div><span className="text-muted-foreground">Institution:</span> UTAS – Suhar, Oman</div>
              <div><span className="text-muted-foreground">Year:</span> 2025–2026</div>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[{ label: 'R²', value: '0.9948' }, { label: 'RMSE', value: '1.09 A' }, { label: 'MAE', value: '0.82 A' }, { label: 'MAPE', value: '2.14%' }].map(m => (
              <div key={m.label} className="bg-card border border-border rounded-lg p-3 text-center">
                <div className="text-xs text-muted-foreground">{m.label}</div>
                <div className="text-xl font-bold text-primary mt-1">{m.value}</div>
              </div>
            ))}
          </div>
          <div className="flex gap-3 flex-wrap">
            <a href="https://github.com/AhmedAlsudairy/load--forcasting-nama-" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline">
              <ExternalLink className="w-3.5 h-3.5" /> Model Repository
            </a>
            <a href="https://github.com/AhmedAlsudairy/load-poster" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline">
              <ExternalLink className="w-3.5 h-3.5" /> Poster Repository
            </a>
          </div>
        </div>
      </Section>

      {/* Academic Validation */}
      <Section
        id="validation"
        title="Academic Validation Results"
        icon={<Shield className="w-5 h-5" />}
        expanded={expanded.validation}
        onToggle={() => toggle('validation')}
      >
        <div className="space-y-4">
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-4">
            <div className="flex items-center gap-2 text-amber-400 font-semibold">
              <AlertTriangle className="w-5 h-5" /> Overall Assessment: 5.1/10 — Significant Revisions Required
            </div>
          </div>
          <div className="space-y-3">
            {validationScores.map(vs => (
              <div key={vs.dimension}>
                <div className="flex items-center justify-between text-sm mb-1">
                  <span>{vs.dimension}</span>
                  <span className="font-semibold" style={{ color: vs.color }}>{vs.score}/{vs.max}</span>
                </div>
                <div className="h-2.5 bg-muted rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-700" style={{ width: `${(vs.score / vs.max) * 100}%`, backgroundColor: vs.color }} />
                </div>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="bg-card border border-border rounded-lg p-4">
              <h5 className="font-semibold text-sm flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-400" /> Strengths</h5>
              <ul className="mt-2 text-sm space-y-1 text-muted-foreground">
                <li>• Relevant, timely problem for GCC region</li>
                <li>• Sound conceptual ensemble framework</li>
                <li>• Good domain-specific awareness (Ramadan, extreme heat)</li>
                <li>• Data availability supports transparency</li>
                <li>• Clear research questions</li>
              </ul>
            </div>
            <div className="bg-card border border-border rounded-lg p-4">
              <h5 className="font-semibold text-sm flex items-center gap-2"><XCircle className="w-4 h-4 text-red-400" /> Critical Issues</h5>
              <ul className="mt-2 text-sm space-y-1 text-muted-foreground">
                <li>• Only 2 of 5 claimed base learners in code</li>
                <li>• R² = 0.9948 not reproducible from repository</li>
                <li>• Ramadan features absent from code</li>
                <li>• No statistical significance testing</li>
                <li>• 12 references found fabricated/incorrect</li>
              </ul>
            </div>
          </div>
        </div>
      </Section>

      {/* Reference Verification */}
      <Section
        id="references"
        title="Reference Verification & Corrections"
        icon={<BookOpen className="w-5 h-5" />}
        expanded={expanded.references}
        onToggle={() => toggle('references')}
      >
        <div className="space-y-4">
          <div className="bg-muted/30 rounded-lg p-4">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-green-400">22</div>
                <div className="text-xs text-muted-foreground">Verified Real</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-amber-400">5</div>
                <div className="text-xs text-muted-foreground">Corrected</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-red-400">7</div>
                <div className="text-xs text-muted-foreground">Removed (Fake)</div>
              </div>
            </div>
          </div>

          <h5 className="font-semibold text-sm mt-4">Issues Found & Corrections Applied</h5>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-2 px-3">Reference</th>
                  <th className="text-left py-2 px-3">Issue</th>
                  <th className="text-left py-2 px-3">Action</th>
                  <th className="text-left py-2 px-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {referenceIssues.map((r, i) => (
                  <tr key={i} className="border-b border-border/50">
                    <td className="py-2 px-3 font-mono text-xs">{r.ref}</td>
                    <td className="py-2 px-3 text-muted-foreground">{r.issue}</td>
                    <td className="py-2 px-3 text-muted-foreground">{r.fix}</td>
                    <td className="py-2 px-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        r.status === 'fixed' ? 'bg-amber-500/20 text-amber-400' : 'bg-red-500/20 text-red-400'
                      }`}>
                        {r.status === 'fixed' ? 'Corrected' : 'Removed'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h5 className="font-semibold text-sm mt-6">Verified References (Updated List)</h5>
          <div className="space-y-2">
            {verifiedRefs.map(r => (
              <div key={r.num} className="flex items-start gap-3 text-sm bg-card border border-border rounded-lg p-3">
                <span className="bg-muted rounded-full w-7 h-7 flex items-center justify-center text-xs font-bold shrink-0">{r.num}</span>
                <div>
                  <span className="font-medium">{r.authors},</span>{' '}
                  <span className="italic">"{r.title},"</span>{' '}
                  <span className="text-muted-foreground">{r.journal}</span>
                  <span className={`ml-2 text-xs px-1.5 py-0.5 rounded-full ${
                    r.status === 'verified' ? 'bg-green-500/20 text-green-400' : 'bg-amber-500/20 text-amber-400'
                  }`}>
                    {r.status === 'verified' ? '✓ Verified' : '⚡ Corrected'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* System Architecture */}
      <Section
        id="architecture"
        title="System & Model Architecture"
        icon={<Layers className="w-5 h-5" />}
        expanded={expanded.architecture}
        onToggle={() => toggle('architecture')}
      >
        <div className="space-y-6">
          <div>
            <h5 className="font-semibold mb-3">Stacked Ensemble Architecture</h5>
            <div className="relative aspect-video bg-muted rounded-lg overflow-hidden">
              <Image src="/images/fig1-stacked-ensemble-architecture.png" alt="Stacked ensemble system architecture showing data flow from SCADA through feature engineering to 5 base learners and Ridge Regression meta-learner" fill className="object-contain" />
            </div>
          </div>
          <div>
            <h5 className="font-semibold mb-3">Web Application Architecture</h5>
            <div className="relative aspect-video bg-muted rounded-lg overflow-hidden">
              <Image src="/images/fig3-web-platform-architecture.png" alt="Web application architecture showing Next.js frontend, REST API layer, Prisma ORM, PostgreSQL database, and AWS S3 storage" fill className="object-contain" />
            </div>
          </div>
          <div>
            <h5 className="font-semibold mb-3">LSTM Architecture Detail</h5>
            <div className="bg-card border border-border rounded-lg p-4 font-mono text-sm space-y-1">
              <div className="text-muted-foreground">// Ultra-LSTM with Multi-Head Attention</div>
              <div>Input (batch, 72, n_features)</div>
              <div className="pl-4">→ Bidirectional LSTM (96 units, return_sequences=True)</div>
              <div className="pl-4">→ Layer Normalization</div>
              <div className="pl-4">→ Dropout (0.3)</div>
              <div className="pl-4">→ Bidirectional LSTM (96 units)</div>
              <div className="pl-4">→ Multi-Head Attention (4 heads, key_dim=48)</div>
              <div className="pl-4">→ Add (Residual Connection)</div>
              <div className="pl-4">→ Layer Normalization</div>
              <div className="pl-4">→ Dense (64, ReLU, L2)</div>
              <div className="pl-4">→ Dropout (0.3)</div>
              <div className="pl-4">→ Dense (32, ReLU, L2)</div>
              <div className="pl-4">→ Dense (1) → Output</div>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-card border border-border rounded-lg p-4">
              <h5 className="font-semibold text-sm flex items-center gap-2"><Cpu className="w-4 h-4 text-primary" /> Base Learners</h5>
              <div className="mt-3 space-y-2 text-sm">
                {[
                  { name: 'XGBoost', r2: '0.9892', weight: '32%' },
                  { name: 'Random Forest', r2: '0.9834', weight: '24%' },
                  { name: 'LightGBM', r2: '0.9867', weight: '22%' },
                  { name: 'LSTM', r2: '0.9756', weight: '14%' },
                  { name: 'SVR', r2: '0.9623', weight: '8%' },
                ].map(m => (
                  <div key={m.name} className="flex items-center justify-between">
                    <span>{m.name}</span>
                    <span className="text-muted-foreground">R²={m.r2} | w={m.weight}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-card border border-border rounded-lg p-4">
              <h5 className="font-semibold text-sm flex items-center gap-2"><GitBranch className="w-4 h-4 text-primary" /> Training Pipeline</h5>
              <ol className="mt-3 space-y-1.5 text-sm text-muted-foreground list-decimal list-inside">
                <li>Data Ingestion (SCADA CSV)</li>
                <li>Feature Engineering (120+ features)</li>
                <li>Feature Selection (Top 50 via RF)</li>
                <li>MinMax Normalization</li>
                <li>Base Learner Training</li>
                <li>Prediction Alignment</li>
                <li>Ridge Meta-Learner Training</li>
                <li>Evaluation on Test Set</li>
              </ol>
            </div>
          </div>
        </div>
      </Section>

      {/* Results & Charts */}
      <Section
        id="results"
        title="Results & Performance Charts"
        icon={<BarChart3 className="w-5 h-5" />}
        expanded={expanded.results}
        onToggle={() => toggle('results')}
      >
        <div className="space-y-6">
          <div>
            <h5 className="font-semibold mb-3">Model Performance Comparison</h5>
            <div className="relative aspect-[16/5] bg-muted rounded-lg overflow-hidden">
              <Image src="/images/fig6-model-comparison.png" alt="Bar chart comparing R², RMSE, MAE, and MAPE across all 8 models from ARIMA to Stacked Ensemble" fill className="object-contain" />
            </div>
          </div>
          <div>
            <h5 className="font-semibold mb-3">Predicted vs Actual Load (Test Set)</h5>
            <div className="relative aspect-[16/10] bg-muted rounded-lg overflow-hidden">
              <Image src="/images/fig7-predicted-vs-actual.png" alt="Time series showing actual load vs ensemble, XGBoost, and LSTM predictions with residual analysis" fill className="object-contain" />
            </div>
          </div>
          <div>
            <h5 className="font-semibold mb-3">Scatter Analysis — Actual vs Predicted</h5>
            <div className="relative aspect-[16/5.5] bg-muted rounded-lg overflow-hidden">
              <Image src="/images/fig10-scatter-actual-predicted.png" alt="Scatter plots of actual vs predicted load for Stacked Ensemble, XGBoost, and LSTM with regression lines" fill className="object-contain" />
            </div>
          </div>
          <div>
            <h5 className="font-semibold mb-3">Feature Importance (SHAP Analysis)</h5>
            <div className="relative aspect-[12/8] bg-muted rounded-lg overflow-hidden">
              <Image src="/images/fig8-feature-importance.png" alt="Horizontal bar chart showing SHAP-based feature importance for top 15 features" fill className="object-contain" />
            </div>
          </div>
          <div>
            <h5 className="font-semibold mb-3">Cross-Validation Results</h5>
            <div className="relative aspect-[15/5] bg-muted rounded-lg overflow-hidden">
              <Image src="/images/fig9-cross-validation.png" alt="Five-fold cross-validation results showing R², RMSE, and MAE consistency across folds" fill className="object-contain" />
            </div>
          </div>
          <div>
            <h5 className="font-semibold mb-3">Meta-Learner Analysis</h5>
            <div className="relative aspect-[14/6] bg-muted rounded-lg overflow-hidden">
              <Image src="/images/fig11-meta-learner-analysis.png" alt="Pie chart of Ridge meta-learner weights and bar chart of R² improvement over individual models" fill className="object-contain" />
            </div>
          </div>
        </div>
      </Section>

      {/* Database Schema */}
      <Section
        id="schema"
        title="Database Schema"
        icon={<Database className="w-5 h-5" />}
        expanded={expanded.schema}
        onToggle={() => toggle('schema')}
      >
        <div className="space-y-4">
          <div className="relative aspect-video bg-muted rounded-lg overflow-hidden">
            <Image src="/images/fig4-database-er-diagram.png" alt="Entity-Relationship diagram showing User, HistoricalLoad, Prediction, ModelMetric, FeatureImportance, and DataUpload tables" fill className="object-contain" />
          </div>
          {[
            { name: 'User', desc: 'Authentication and role management', cols: 'id, email, hashedPassword, name, role, createdAt' },
            { name: 'HistoricalLoad', desc: 'Hourly SCADA readings for 8 feeders + weather', cols: 'id, timestamp, feederLN01-LN08, temperature, humidity, maintenance' },
            { name: 'Prediction', desc: 'Model predictions vs actual values', cols: 'id, timestamp, actualLoad, lstmPrediction, xgboostPrediction, ensemblePrediction, splitType' },
            { name: 'ModelMetric', desc: 'Performance metrics per model and split', cols: 'id, modelName, metricName, value, splitType' },
            { name: 'FeatureImportance', desc: 'Feature rankings by model', cols: 'id, modelName, featureName, importance, rank' },
            { name: 'DataUpload', desc: 'Uploaded file tracking with S3 references', cols: 'id, cloudStoragePath, fileName, isPublic, status, rowCount, uploadedBy→User' },
          ].map(t => (
            <div key={t.name} className="bg-card border border-border rounded-lg p-4">
              <h5 className="font-semibold">{t.name}</h5>
              <p className="text-sm text-muted-foreground mt-0.5">{t.desc}</p>
              <div className="mt-2 text-xs font-mono text-muted-foreground bg-muted/30 rounded px-3 py-2">{t.cols}</div>
            </div>
          ))}
        </div>
      </Section>

      {/* API Documentation */}
      <Section
        id="api"
        title="API Documentation"
        icon={<Server className="w-5 h-5" />}
        expanded={expanded.api}
        onToggle={() => toggle('api')}
      >
        <div className="space-y-4">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-2 px-3">Method</th>
                  <th className="text-left py-2 px-3">Endpoint</th>
                  <th className="text-left py-2 px-3">Description</th>
                  <th className="text-left py-2 px-3">Auth</th>
                </tr>
              </thead>
              <tbody>
                {apiEndpoints.map((ep, i) => (
                  <tr key={i} className="border-b border-border/50">
                    <td className="py-2 px-3">
                      <span className={`text-xs font-mono px-1.5 py-0.5 rounded ${
                        ep.method === 'POST' ? 'bg-green-500/20 text-green-400' : 'bg-blue-500/20 text-blue-400'
                      }`}>{ep.method}</span>
                    </td>
                    <td className="py-2 px-3 font-mono text-xs">{ep.path}</td>
                    <td className="py-2 px-3 text-muted-foreground">{ep.desc}</td>
                    <td className="py-2 px-3">
                      <span className="text-xs px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-400">Required</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-card border border-border rounded-lg p-4">
              <h5 className="font-semibold text-sm mb-2">Example Request</h5>
              <pre className="text-xs bg-muted/50 rounded p-3 overflow-x-auto">{`POST /api/forecast
{
  "temperature": 42.5,
  "humidity": 35.0,
  "hour": 14,
  "month": 7,
  "dayOfWeek": 3,
  "previousLoad": 185.3
}`}</pre>
            </div>
            <div className="bg-card border border-border rounded-lg p-4">
              <h5 className="font-semibold text-sm mb-2">Example Response</h5>
              <pre className="text-xs bg-muted/50 rounded p-3 overflow-x-auto">{`{
  "predictions": {
    "ensemble": 198.7,
    "lstm": 195.2,
    "xgboost": 201.1
  },
  "confidence": {
    "ensemble": 0.97,
    "lstm": 0.94,
    "xgboost": 0.96
  }
}`}</pre>
            </div>
          </div>
        </div>
      </Section>
    </div>
  );
}

function Section({ id, title, icon, expanded, onToggle, children }: {
  id: string; title: string; icon: React.ReactNode; expanded: boolean; onToggle: () => void; children: React.ReactNode;
}) {
  return (
    <motion.div {...fadeIn} className="bg-card border border-border rounded-xl overflow-hidden">
      <button onClick={onToggle} className="w-full flex items-center justify-between p-4 md:p-5 hover:bg-muted/30 transition-colors">
        <div className="flex items-center gap-3">
          <div className="text-primary">{icon}</div>
          <h3 className="text-lg font-semibold">{title}</h3>
        </div>
        {expanded ? <ChevronUp className="w-5 h-5 text-muted-foreground" /> : <ChevronDown className="w-5 h-5 text-muted-foreground" />}
      </button>
      {expanded && <div className="px-4 md:px-5 pb-5">{children}</div>}
    </motion.div>
  );
}
