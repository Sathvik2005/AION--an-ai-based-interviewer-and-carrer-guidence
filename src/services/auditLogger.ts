export interface AuditLog {
  timestamp: string;
  module: string;
  action: string;
  input_summary: any;
  output_summary: any;
  score_trace?: any;
  confidence_level?: number;
}

class AuditLogger {
  private logs: AuditLog[] = [];

  log(module: string, action: string, input: any, output: any, trace?: any, confidence?: number) {
    const entry: AuditLog = {
      timestamp: new Date().toISOString(),
      module,
      action,
      input_summary: this.summarize(input),
      output_summary: this.summarize(output),
      score_trace: trace,
      confidence_level: confidence
    };
    
    this.logs.push(entry);
    console.log(`[AUDIT][${module}] ${action}`, entry);
    
    // In a real backend, this would write to a DB. 
    // For frontend, we could store in localStorage if needed.
  }

  private summarize(data: any): any {
    // Simple helper to avoid logging massive objects if not needed
    if (typeof data === 'string' && data.length > 100) {
      return data.substring(0, 100) + "...";
    }
    return data;
  }

  getLogs() {
    return this.logs;
  }
}

export const auditLogger = new AuditLogger();