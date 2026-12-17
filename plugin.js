/*
 * Ohmydesk 插件模板。
 *
 * 这个文件会在 Web Worker 中执行，不能操作 DOM，也不能直接 fetch。
 * 网络、存储和 Native Host 能力都通过 ctx 的宿主 API。
 * 改完 id/name/version/author 后，记得同步 plugin.manifest.json。
 */

/* @ohmydesk-manifest */
export const manifest = {
  schema: 1,
  id: 'example',
  name: '示例插件',
  version: '0.1.0',
  author: 'your-github-name',
  description: '一个可以直接安装的最小插件，展示当前语言和时区。',
  tags: ['示例', '入门'],
  entry: './plugin.js',
  cors: [],
  apis: [],
  nativeHost: [],
  settings: [
    {
      key: 'label',
      label: '卡片标题',
      type: 'text',
      default: 'Hello',
      placeholder: '显示在卡片顶部',
    },
  ],
  risk: 'low',
};

export default {
  id: 'example',
  name: '示例插件',

  settings: manifest.settings,

  async run(ctx) {
    const label = String(ctx.options?.label || 'Hello');
    return {
      view: 'kv',
      values: [
        { label: '标题', value: label },
        { label: '语言', value: ctx.env.language },
        { label: '时区', value: ctx.env.timezone },
        { label: '运行在 Worker', value: ctx.env.worker ? '是' : '否' },
      ],
      latencyMs: 0,
      updatedAt: Math.floor(Date.now() / 1000),
    };
  },
};
