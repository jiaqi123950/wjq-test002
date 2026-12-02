import { useState } from 'react';
import { Settings, X, Check, Copy, Database, AlertTriangle, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import {
  getSupabaseConfig,
  saveSupabaseConfig,
  clearSupabaseConfig,
  isUsingDefaultConfig,
} from '@client/src/utils/supabase';
import { SUPABASE_CREATE_TABLE_SQL } from '@client/src/utils/supabase-sql';

interface SupabaseConfigPanelProps {
  onConfigChange: () => void;
}

export default function SupabaseConfigPanel({
  onConfigChange,
}: SupabaseConfigPanelProps) {
  const [open, setOpen] = useState(false);
  const config = getSupabaseConfig();
  const [url, setUrl] = useState(config.url);
  const [anonKey, setAnonKey] = useState(config.anonKey);
  const [testing, setTesting] = useState(false);
  const [showSql, setShowSql] = useState(false);

  const handleSave = async () => {
    if (!url.trim() || !anonKey.trim()) {
      toast.error('请填写完整的项目地址和 anon 公钥');
      return;
    }

    setTesting(true);
    try {
      const { createClient } = await import('@supabase/supabase-js');
      const testClient = createClient(url.trim(), anonKey.trim());
      const { error } = await testClient.from('tasks').select('id').limit(1);

      if (error && error.code !== '42P01') {
        throw new Error(error.message);
      }

      saveSupabaseConfig({ url: url.trim(), anonKey: anonKey.trim() });
      toast.success('Supabase 配置已保存');
      setOpen(false);
      onConfigChange();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : '连接失败';
      toast.error(`连接失败：${message}`);
    } finally {
      setTesting(false);
    }
  };

  const handleClear = () => {
    clearSupabaseConfig();
    const defaultConfig = getSupabaseConfig();
    setUrl(defaultConfig.url);
    setAnonKey(defaultConfig.anonKey);
    toast.success('已恢复默认配置');
    setOpen(false);
    onConfigChange();
  };

  const copySql = async () => {
    try {
      await navigator.clipboard.writeText(SUPABASE_CREATE_TABLE_SQL);
      toast.success('建表 SQL 已复制到剪贴板');
    } catch {
      toast.error('复制失败，请手动复制');
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="icon" aria-label="Supabase 设置">
          <Settings className="w-4 h-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Database className="w-5 h-5" />
            Supabase 配置
          </DialogTitle>
          <DialogDescription>
            配置你自己的 Supabase 项目地址和 anon 公钥，所有任务数据将存储在你的 Supabase 中。
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">
              项目地址 (Project URL)
            </label>
            <Input
              placeholder="https://your-project.supabase.co"
              value={url}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setUrl(e.target.value)
              }
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">
              anon 公钥 (anon public key)
            </label>
            <Input
              type="password"
              placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
              value={anonKey}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setAnonKey(e.target.value)
              }
            />
          </div>

          <div className="rounded-lg border border-border bg-muted/50 p-3">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-warning flex-shrink-0 mt-0.5" />
              <div className="text-xs text-muted-foreground space-y-1">
                <p>
                  配置保存在浏览器本地（localStorage），仅当前浏览器可用。
                </p>
                <p>
                  本应用使用 anon 公钥通过后端访问 Supabase，无需登录。请确保你的 tasks 表已创建并为 anon 角色配置了读写权限（建表 SQL 中已包含 GRANT 和 RLS 策略）。
                </p>
              </div>
            </div>
          </div>

          <div>
            <button
              type="button"
              onClick={() => setShowSql(!showSql)}
              className="text-sm text-primary hover:underline flex items-center gap-1"
            >
              {showSql ? <X className="w-3 h-3" /> : <Check className="w-3 h-3" />}
              {showSql ? '隐藏建表 SQL' : '查看建表 SQL'}
            </button>
            {showSql && (
              <div className="mt-2 relative">
                <pre className="bg-muted rounded-lg p-3 text-xs overflow-auto max-h-64 whitespace-pre-wrap break-all">
                  {SUPABASE_CREATE_TABLE_SQL}
                </pre>
                <Button
                  size="sm"
                  variant="outline"
                  className="absolute top-2 right-2"
                  onClick={copySql}
                >
                  <Copy className="w-3 h-3" />
                  复制
                </Button>
              </div>
            )}
          </div>
        </div>

        <DialogFooter className="flex justify-between">
          <Button
            variant="ghost"
            onClick={handleClear}
            disabled={isUsingDefaultConfig()}
          >
            <RotateCcw className="w-3 h-3 mr-1" />
            恢复默认
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSave} disabled={testing}>
              {testing ? '连接测试中...' : '保存并测试连接'}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
