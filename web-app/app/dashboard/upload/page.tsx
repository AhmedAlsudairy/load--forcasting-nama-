"use client";
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Upload, FileSpreadsheet, CheckCircle, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSession } from 'next-auth/react';

export default function UploadPage() {
  const { data: session } = useSession() || {};
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e?.target?.files?.[0] ?? null;
    setFile(selected);
    setStatus('idle');
    setMessage('');
  };

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    setStatus('idle');
    try {
      // Step 1: Get presigned URL
      const presignRes = await fetch('/api/upload/presigned', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileName: file?.name, contentType: file?.type || 'text/csv' }),
      });
      if (!presignRes.ok) throw new Error('Failed to get upload URL');
      const { uploadUrl, cloud_storage_path } = await presignRes.json();

      // Step 2: Upload to S3
      const headers: Record<string, string> = { 'Content-Type': file?.type || 'text/csv' };
      // Check if content-disposition is in signed headers
      const url = new URL(uploadUrl);
      const signedHeaders = url?.searchParams?.get?.('X-Amz-SignedHeaders') ?? '';
      if (signedHeaders?.includes?.('content-disposition')) {
        headers['Content-Disposition'] = 'attachment';
      }
      const uploadRes = await fetch(uploadUrl, { method: 'PUT', headers, body: file });
      if (!uploadRes.ok) throw new Error('Failed to upload file to storage');

      // Step 3: Record upload
      const completeRes = await fetch('/api/upload/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cloud_storage_path, fileName: file?.name, isPublic: false }),
      });
      if (!completeRes.ok) throw new Error('Failed to record upload');

      setStatus('success');
      setMessage(`Successfully uploaded ${file?.name}`);
      setFile(null);
    } catch (err: any) {
      console.error(err);
      setStatus('error');
      setMessage(err?.message ?? 'Upload failed');
    }
    setUploading(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight flex items-center gap-2">
          <Upload className="w-6 h-6 text-primary" /> Upload Data
        </h1>
        <p className="text-sm text-muted-foreground mt-1">Upload new SCADA load data files for analysis</p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card border border-border rounded-xl p-6 max-w-2xl"
        style={{ boxShadow: 'var(--shadow-sm)' }}
      >
        <div className="border-2 border-dashed border-border rounded-xl p-10 text-center hover:border-primary/50 transition-colors">
          <FileSpreadsheet className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-sm font-medium">Drop a CSV or Excel file here</p>
          <p className="text-xs text-muted-foreground mt-1">Supported: .csv, .xlsx (max 100MB)</p>
          <input
            type="file"
            accept=".csv,.xlsx,.xls"
            onChange={handleFileChange}
            className="mt-4 text-sm"
          />
        </div>

        {file && (
          <div className="mt-4 p-3 bg-background/50 rounded-lg flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">{file?.name}</p>
              <p className="text-xs text-muted-foreground">{((file?.size ?? 0) / 1024)?.toFixed?.(1)} KB</p>
            </div>
            <Button onClick={handleUpload} disabled={uploading} size="sm">
              {uploading ? 'Uploading...' : 'Upload'}
            </Button>
          </div>
        )}

        {status === 'success' && (
          <div className="mt-4 p-3 rounded-lg bg-green-500/10 border border-green-500/20 flex items-center gap-2 text-green-600 dark:text-green-400">
            <CheckCircle className="w-4 h-4" />
            <span className="text-sm">{message}</span>
          </div>
        )}
        {status === 'error' && (
          <div className="mt-4 p-3 rounded-lg bg-destructive/10 border border-destructive/20 flex items-center gap-2 text-destructive">
            <AlertCircle className="w-4 h-4" />
            <span className="text-sm">{message}</span>
          </div>
        )}
      </motion.div>

      {/* Expected Format */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-card border border-border rounded-xl p-6 max-w-2xl"
        style={{ boxShadow: 'var(--shadow-sm)' }}
      >
        <h3 className="font-display font-semibold mb-3">Expected Data Format</h3>
        <p className="text-sm text-muted-foreground mb-4">Upload CSV files with the following columns for best results:</p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-2 px-3 text-xs text-muted-foreground">Column</th>
                <th className="text-left py-2 px-3 text-xs text-muted-foreground">Type</th>
                <th className="text-left py-2 px-3 text-xs text-muted-foreground">Description</th>
              </tr>
            </thead>
            <tbody className="text-xs">
              {[
                { col: 'Time', type: 'datetime', desc: 'Hourly timestamp' },
                { col: 'KHBR01_K_LN01..LN08_Q0_Y_PH_I', type: 'float', desc: 'Feeder current readings (Amps)' },
                { col: 'Temperature_C', type: 'float', desc: 'Temperature in Celsius' },
                { col: 'Humidity_Percent', type: 'float', desc: 'Relative humidity (%)' },
                { col: 'LN01..LN08_Maintenance', type: 'int (0/1)', desc: 'Maintenance flag' },
              ]?.map?.((row: any, i: number) => (
                <tr key={i} className="border-b border-border/50">
                  <td className="py-2 px-3 font-mono">{row?.col}</td>
                  <td className="py-2 px-3">{row?.type}</td>
                  <td className="py-2 px-3 text-muted-foreground">{row?.desc}</td>
                </tr>
              )) ?? []}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
