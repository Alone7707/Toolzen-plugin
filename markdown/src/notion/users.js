/* Notion 集成自身的 bot 用户信息：用来给账户取默认名称与工作区。 */

/**
 * 读取当前令牌对应的 bot 用户。
 * Notion 的 /v1/users/me 返回 bot 的 owner 与 workspace_name，
 * 拿不到名字时各字段退化为空串，不影响连接流程。
 *
 * @returns {Promise<{ id: string, name: string, workspace: string }>}
 */
export async function getBotUser(client) {
  const data = await client.request('/v1/users/me')
  const name = String(data?.name ?? '').trim()
  const workspace = String(data?.bot?.workspace_name ?? '').trim()
  return {
    id: String(data?.id ?? ''),
    name,
    workspace
  }
}
