export const SUPABASE_CREATE_TABLE_SQL = `-- Supabase 任务表建表 SQL
-- 在 Supabase SQL Editor 中执行以下语句即可创建任务表

-- 1. 创建 tasks 表
CREATE TABLE IF NOT EXISTS tasks (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title TEXT NOT NULL,
  priority TEXT NOT NULL DEFAULT '中' CHECK (priority IN ('高', '中', '低')),
  completed BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. 授予 anon 角色表级权限
GRANT SELECT, INSERT, UPDATE, DELETE ON tasks TO anon;
GRANT USAGE, SELECT ON SEQUENCE tasks_id_seq TO anon;

-- 3. 启用行级安全（RLS）
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

-- 4. 创建 anon 角色的读写策略
CREATE POLICY "Allow anon read" ON tasks
  FOR SELECT TO anon USING (true);

CREATE POLICY "Allow anon insert" ON tasks
  FOR INSERT TO anon WITH CHECK (true);

CREATE POLICY "Allow anon update" ON tasks
  FOR UPDATE TO anon USING (true);

CREATE POLICY "Allow anon delete" ON tasks
  FOR DELETE TO anon USING (true);
`;
