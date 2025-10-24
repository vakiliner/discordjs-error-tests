import { Events } from 'discord.js'
import { admin, client, checks, ChecksConst } from './checks'

// #region Settings

// Your ID to use commands
export const DEVELOPER_ID = ''
// Your test account or bot, which should not have administrator permissions and should be below the test bot
export const SECOND_USER_ID = ''
// The admin bot token, which must have administrator permissions and be above all other members
export const BOT_ADMIN_TOKEN = ''
// The token of the test bot that will be tested
// He shouldn't have all permissions, including basic ones!
export const TEST_BOT_TOKEN = ''
export const SKIP_TIMEOUTS = true

// #endregion

if (!SECOND_USER_ID) throw new TypeError('Second user id not pasted')

const command = /^!check ?(?<key>[a-z0-9_]*)$/i

admin.once(Events.ClientReady, (client) => console.log(`Admin ${client.user.displayName} is ready`))
client.once(Events.ClientReady, (client) => console.log(`Client ${client.user.displayName} is ready`))
admin.on(Events.Error, console.error)
client.on(Events.Error, console.error)

admin.on(Events.MessageCreate, async (message) => {
	const { guild: adminGuild } = message
	if (message.author.id === DEVELOPER_ID && adminGuild) {
		const match = message.content.match(command)
		if (match?.groups) {
			const guild = client.guilds.cache.get(adminGuild.id)
			if (!guild) {
				await message.reply('Guild not found')
				return
			}
			const { key } = match.groups
			const run: ChecksConst = {}
			if (key === 'all') {
				Object.assign(run, checks)
			} else {
				const check = checks[key]
				if (!check) {
					await message.reply('Check not found')
					return
				}
				run[key] = check
			}
			await message.reply('Checks started, see console')
			const fails: string[] = []
			for (const key in run) {
				const check = run[key]
				console.log(`Started check ${key}`)
				try {
					const error = await check(adminGuild, guild)
					console.log(`Check ${key} ${!error ? 'success' : 'failed'}`)
					if (error) {
						fails.push(key)
						console.error(error)
					}
				} catch (err) {
					console.log(`Unhandled error ${key}`)
					console.error(err)
				}
			}
			console.log(`Fails: ${fails.join(', ') || 'No fails'}`)
		}
	}
})

admin.login(BOT_ADMIN_TOKEN)
client.login(TEST_BOT_TOKEN)