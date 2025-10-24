import { SECOND_USER_ID, SKIP_TIMEOUTS } from '.'
import { ChannelType, Client, GatewayIntentBits, Guild, GuildMember, Message, PermissionFlagsBits, Role, ThreadMember } from 'discord.js'

export const admin = new Client({
	intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers, GatewayIntentBits.GuildPresences, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent]
})
export const client = new Client({
	intents: [GatewayIntentBits.Guilds]
})

function injectGuildMember(guild: Guild): GuildMember {
	if (!client.isReady()) throw new Error('Client not ready')
	const member = guild.members.cache.get(client.user.id)
	if (!member) throw new Error('Member not cached')
	return member
}

function injectRole(member: Guild | GuildMember): Role {
	if (member instanceof Guild) member = injectGuildMember(member)
	const role = member.roles.botRole
	if (!role) throw new Error('Bot not have a role')
	return role
}

function step(step: number, message: string) {
	console.log(`Step ${step}. ${message}`)
}

async function guildEmojiDeletable(adminGuild: Guild, guild: Guild) {
	if (SKIP_TIMEOUTS) return
	const member = injectGuildMember(adminGuild)
	const role = injectRole(member)
	step(1, 'Give permissions to create emoji')
	await role.setPermissions([PermissionFlagsBits.CreateGuildExpressions, PermissionFlagsBits.ManageGuildExpressions])
	step(2, 'Сreate emoji')
	const emoji = await guild.emojis.create({
		name: 'discordjs',
		attachment: 'discordjs.png'
	})
	step(3, 'Leave the required permissions')
	await role.setPermissions([PermissionFlagsBits.ManageGuildExpressions])
	step(4, 'Give timeout')
	await member.timeout(60_000)
	step(5, 'Check deletable now')
	if (emoji.deletable) {
		console.log('Step 5: There may be an error here')
	} else {
		console.log('Step 5: emoji not deletable, clearing timeout...')
		await member.timeout(null)
	}
	step(6, 'Check deletable and delete if possible')
	let deleted = false
	try {
		if (emoji.deletable) {
			await emoji.delete()
			deleted = true
		}
	} catch (err) {
		console.log('Step 6 failed, emoji cannot be deleted')
		return err
	} finally {
		step(7, 'Clean after checking')
		await role.setPermissions([])
		if (member.isCommunicationDisabled()) await member.timeout(null)
		if (!deleted) await adminGuild.emojis.delete(emoji.id).catch(console.error)
	}
}

async function guildInviteDeletable(adminGuild: Guild, guild: Guild) {
	if (SKIP_TIMEOUTS) return
	const member = injectGuildMember(adminGuild)
	const role = injectRole(member)
	step(1, 'Give permissions to create text channel and invite')
	await role.setPermissions([PermissionFlagsBits.ManageChannels, PermissionFlagsBits.CreateInstantInvite])
	step(2, 'Create text channel and invite')
	const channel = await guild.channels.create({
		type: ChannelType.GuildText,
		name: 'discordjs-test'
	})
	const invite = await channel.createInvite()
	step(3, 'Leave the required permissions')
	await role.setPermissions([PermissionFlagsBits.ManageChannels])
	step(4, 'Give timeout')
	await member.timeout(60_000)
	step(5, 'Check deletable now')
	if (invite.deletable) {
		console.log('Step 5: There may be an error here')
	} else {
		console.log('Step 5: invite not deletable, clearing timeout...')
		await member.timeout(null)
	}
	step(6, 'Check deletable and delete if possible')
	let deleted = false
	try {
		if (invite.deletable) {
			await invite.delete()
			deleted = true
		}
	} catch (err) {
		console.log('Step 6 failed, invite cannot be deleted')
		return err
	} finally {
		step(7, 'Clean after checking')
		await role.setPermissions([])
		if (member.isCommunicationDisabled()) await member.timeout(null)
		await adminGuild.channels.delete(channel.id)
	}
}

async function guildMemberModeratable(adminGuild: Guild, guild: Guild) {
	if (SKIP_TIMEOUTS) return
	const member = injectGuildMember(adminGuild)
	const role = injectRole(member)
	const target = await guild.members.fetch(SECOND_USER_ID)
	if (!target.manageable) throw new Error('Target member not manageable')
	step(1, 'Give required permissions')
	await role.setPermissions([PermissionFlagsBits.ModerateMembers])
	step(2, 'Give timeout')
	await member.timeout(60_000)
	step(3, 'Check moderatable now')
	if (target.moderatable) {
		console.log('Step 3: There may be an error here')
	} else {
		console.log('Step 3: member not moderatable, clearing timeout...')
		await member.timeout(null)
	}
	step(4, 'Check moderatable and moderate if possible')
	let given = false
	try {
		// Also works for both kickable and bannable
		if (target.moderatable) {
			await target.timeout(60_000)
			given = true
		}
	} catch (err) {
		console.log('Step 4 failed, member cannot be moderated')
		return err
	} finally {
		step(5, 'Clean after checking')
		await role.setPermissions([])
		if (member.isCommunicationDisabled()) await member.timeout(null)
		if (target.isCommunicationDisabled()) await target.timeout(null)
	}
}

async function messageEditable(adminGuild: Guild, guild: Guild) {
	if (SKIP_TIMEOUTS) return
	const member = injectGuildMember(adminGuild)
	const role = injectRole(member)
	step(1, 'Give permissions to create text channel and message')
	await role.setPermissions([PermissionFlagsBits.ManageChannels, PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages])
	step(2, 'Create text channel and message')
	const channel = await guild.channels.create({
		type: ChannelType.GuildText,
		name: 'discordjs-test'
	})
	const message = await channel.send('Hello world!')
	step(3, 'Leave the required permissions')
	await role.setPermissions([PermissionFlagsBits.ViewChannel])
	step(4, 'Give timeout')
	await member.timeout(60_000)
	step(5, 'Check editable now')
	if (message.editable) {
		console.log('Step 5: There may be an error here')
	} else {
		console.log('Step 5: message not editable, clearing timeout...')
		await member.timeout(null)
	}
	step(6, 'Check editable and edit if possible')
	let edited = false
	try {
		if (message.editable) {
			await message.edit('Hey everyone!')
			edited = true
		}
	} catch (err) {
		console.log('Step 6 failed, message cannot be edited')
		return err
	} finally {
		step(7, 'Clean after checking')
		await role.setPermissions([])
		if (member.isCommunicationDisabled()) await member.timeout(null)
		await adminGuild.channels.delete(channel.id)
	}
}

async function messageBulkDeletable(adminGuild: Guild, guild: Guild) {
	if (SKIP_TIMEOUTS) return
	const member = injectGuildMember(adminGuild)
	const role = injectRole(member)
	step(1, 'Give permissions to create text channel and message')
	await role.setPermissions([PermissionFlagsBits.ManageChannels, PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages])
	step(2, 'Create text channel and message')
	const channel = await guild.channels.create({
		type: ChannelType.GuildText,
		name: 'discordjs-test'
	})
	const messages: Message<true>[] = []
	for (let i = 1; i <= 2; i++) {
		messages.push(await channel.send(`Hello world! ${i}`))
	}
	step(3, 'Leave the required permissions')
	await role.setPermissions([PermissionFlagsBits.ViewChannel, PermissionFlagsBits.ManageMessages])
	step(4, 'Give timeout')
	await member.timeout(60_000)
	step(5, 'Check bulkDeletable now')
	if (messages.every((m) => m.bulkDeletable)) {
		console.log('Step 5: There may be an error here')
	} else {
		console.log('Step 5: messages not bulkDeletable, clearing timeout...')
		await member.timeout(null)
	}
	step(6, 'Check bulkDeletable and delete if possible')
	let deleted = false
	try {
		if (messages.every((m) => m.bulkDeletable)) {
			await channel.bulkDelete(messages)
			deleted = true
		}
	} catch (err) {
		console.log('Step 6 failed, messages cannot be bulk deleted')
		return err
	} finally {
		step(7, 'Clean after checking')
		await role.setPermissions([])
		if (member.isCommunicationDisabled()) await member.timeout(null)
		await adminGuild.channels.delete(channel.id)
	}
}

async function messagePinnable(adminGuild: Guild, guild: Guild) {
	const member = injectGuildMember(adminGuild)
	const role = injectRole(member)
	step(1, 'Give permissions to create text channel and message')
	await role.setPermissions([PermissionFlagsBits.ManageChannels, PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages])
	step(2, 'Create text channel and message')
	const channel = await guild.channels.create({
		type: ChannelType.GuildText,
		name: 'discordjs-test'
	})
	const message = await channel.send('Hello world!')
	step(3, 'Leave the required permissions')
	await role.setPermissions([PermissionFlagsBits.ViewChannel, PermissionFlagsBits.PinMessages, PermissionFlagsBits.ManageMessages])
	step(4, SKIP_TIMEOUTS ? 'Timeout skipped' : 'Give timeout')
	if (!SKIP_TIMEOUTS) await member.timeout(60_000)
	step(5, 'Check pinnable now')
	if (message.pinnable) {
		console.log('Step 5: There may be an error here')
	} else {
		console.log(`Step 5: message not pinnable${SKIP_TIMEOUTS ? '' : ', clearing timeout...'}`)
		if (!SKIP_TIMEOUTS) await member.timeout(null)
	}
	step(6, 'Check pinnable and pin if possible')
	let pinned = false
	try {
		if (message.pinnable) {
			await message.pin()
			pinned = true
		}
	} catch (err) {
		console.log('Step 6 failed, message cannot be pinned')
		return err
	} finally {
		step(7, 'Clean after checking')
		await role.setPermissions([])
		if (member.isCommunicationDisabled()) await member.timeout(null)
		await adminGuild.channels.delete(channel.id)
	}
}

async function threadChannelEditable(adminGuild: Guild, guild: Guild) {
	const member = injectGuildMember(adminGuild)
	const role = injectRole(member)
	step(1, 'Give permissions to create text channel and thread channel')
	await role.setPermissions([PermissionFlagsBits.ManageChannels, PermissionFlagsBits.ViewChannel, PermissionFlagsBits.CreatePublicThreads])
	step(2, 'Create text channel and thread channel')
	const channel = await guild.channels.create({
		type: ChannelType.GuildText,
		name: 'discordjs-test'
	})
	const thread = await channel.threads.create({
		type: ChannelType.PublicThread,
		name: 'Thread Channel'
	})
	step(3, 'Leave the required permissions')
	await role.setPermissions([])
	step(4, SKIP_TIMEOUTS ? 'Timeout skipped' : 'Give timeout')
	if (!SKIP_TIMEOUTS) await member.timeout(60_000)
	step(5, 'Check editable now')
	if (thread.editable) {
		console.log('Step 5: There may be an error here')
	} else {
		console.log(`Step 5: thread not editable${SKIP_TIMEOUTS ? '' : ', clearing timeout...'}`)
		if (!SKIP_TIMEOUTS) await member.timeout(null)
	}
	step(6, 'Check editable and edit if possible')
	let edited = false
	try {
		if (thread.editable) {
			await thread.edit({
				name: 'The thread'
			})
			edited = true
		}
	} catch (err) {
		console.log('Step 6 failed, thread cannot be edited')
		return err
	} finally {
		step(7, 'Clean after checking')
		await role.setPermissions([])
		if (member.isCommunicationDisabled()) await member.timeout(null)
		await adminGuild.channels.delete(channel.id)
	}
}

async function threadChannelJoinable(adminGuild: Guild, guild: Guild) {
	const member = injectGuildMember(adminGuild)
	const role = injectRole(member)
	step(1, 'Give permissions to create text channel and thread channel')
	await role.setPermissions([PermissionFlagsBits.ManageChannels, PermissionFlagsBits.ViewChannel, PermissionFlagsBits.CreatePrivateThreads])
	step(2, 'Create text channel and thread channel')
	const channel = await guild.channels.create({
		type: ChannelType.GuildText,
		name: 'discordjs-test'
	})
	const thread = await channel.threads.create({
		type: ChannelType.PrivateThread,
		name: 'Private Thread Channel'
	})
	await thread.leave()
	step(3, 'Leave the required permissions')
	await role.setPermissions([PermissionFlagsBits.ManageThreads])
	step(4, SKIP_TIMEOUTS ? 'Timeout skipped' : 'Give timeout')
	if (!SKIP_TIMEOUTS) await member.timeout(60_000)
	step(5, 'Check joinable now')
	if (thread.joinable) {
		console.log('Step 5: There may be an error here')
	} else {
		console.log(`Step 5: thread not joinable${SKIP_TIMEOUTS ? '' : ', clearing timeout...'}`)
		if (!SKIP_TIMEOUTS) await member.timeout(null)
	}
	step(6, 'Check joinable and join if possible')
	let joined = false
	try {
		if (thread.joinable) {
			await thread.join()
			joined = true
		}
	} catch (err) {
		console.log('Step 6 failed, thread cannot be joined')
		return err
	} finally {
		step(7, 'Clean after checking')
		await role.setPermissions([])
		if (member.isCommunicationDisabled()) await member.timeout(null)
		await adminGuild.channels.delete(channel.id)
	}
}

async function threadChannelSendable(adminGuild: Guild, guild: Guild) {
	const member = injectGuildMember(adminGuild)
	const role = injectRole(member)
	step(1, 'Give permissions to create text channel and thread channel')
	await role.setPermissions([PermissionFlagsBits.ManageChannels, PermissionFlagsBits.ViewChannel, PermissionFlagsBits.CreatePublicThreads, PermissionFlagsBits.ManageThreads, PermissionFlagsBits.SendMessagesInThreads])
	step(2, 'Create text channel and thread channel')
	const channel = await guild.channels.create({
		type: ChannelType.GuildText,
		name: 'discordjs-test'
	})
	const thread = await channel.threads.create({
		type: ChannelType.PublicThread,
		name: 'Thread Channel'
	})
	await thread.setLocked(true)
	step(3, 'Leave the required permissions')
	await role.setPermissions([PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessagesInThreads])
	step(4, 'Check sendable now')
	if (thread.sendable) {
		console.log('Step 4: There may be an error here')
	}
	step(5, 'Check sendable and send if possible')
	let sented = false
	try {
		if (thread.sendable) {
			await thread.send('Hello world!')
			sented = true
		}
	} catch (err) {
		console.log('Step 5 failed, thread in not sendable')
		return err
	} finally {
		step(6, 'Clean after checking')
		await role.setPermissions([])
		await adminGuild.channels.delete(channel.id)
	}
}

async function threadMemberManageable(adminGuild: Guild, guild: Guild) {
	const member = injectGuildMember(adminGuild)
	const role = injectRole(member)
	step(1, 'Give permissions to create text channel and thread channel')
	await role.setPermissions([PermissionFlagsBits.ManageChannels, PermissionFlagsBits.ViewChannel, PermissionFlagsBits.CreatePublicThreads, PermissionFlagsBits.SendMessagesInThreads])
	step(2, 'Create text channel and thread channel')
	const channel = await guild.channels.create({
		type: ChannelType.GuildText,
		name: 'discordjs-test'
	})
	const thread = await channel.threads.create({
		type: ChannelType.PublicThread,
		name: 'Thread Channel'
	})
	const userId = adminGuild.client.user.id
	await thread.members.add(userId)
	const threadMember = await thread.members.fetch(userId)
	step(3, 'Leave the required permissions')
	await role.setPermissions([PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessagesInThreads])
	step(4, 'Check manageable now')
	if (threadMember.manageable) {
		console.log('Step 4: There may be an error here')
	}
	step(5, 'Check manageable and manage if possible')
	let removed = false
	try {
		if (threadMember.manageable) {
			await threadMember.remove()
			removed = true
		}
	} catch (err) {
		console.log('Step 5 failed, threadMember in not manageable')
		return err
	} finally {
		step(6, 'Clean after checking')
		await role.setPermissions([])
		await adminGuild.channels.delete(channel.id)
	}
}

export type ChecksConst = Record<string, (adminGuild: Guild, guild: Guild) => Promise<any>>

export const checks: ChecksConst = {
	guildEmojiDeletable,
	guildInviteDeletable,
	guildMemberModeratable,
	messageEditable,
	messageBulkDeletable,
	messagePinnable,
	threadChannelEditable,
	threadChannelJoinable,
	threadChannelSendable,
	threadMemberManageable
}