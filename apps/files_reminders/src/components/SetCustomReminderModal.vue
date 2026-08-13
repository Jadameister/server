<!--
  - SPDX-FileCopyrightText: 2023 Nextcloud GmbH and Nextcloud contributors
  - SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import type { INode } from '@nextcloud/files'

import { showError, showSuccess } from '@nextcloud/dialogs'
import { emit as emitEventBus } from '@nextcloud/event-bus'
import { t } from '@nextcloud/l10n'
import { onMounted, ref, useTemplateRef } from 'vue'
import NcButton from '@nextcloud/vue/components/NcButton'
import NcDateTime from '@nextcloud/vue/components/NcDateTime'
import NcDateTimePickerNative from '@nextcloud/vue/components/NcDateTimePickerNative'
import NcDialog from '@nextcloud/vue/components/NcDialog'
import NcNoteCard from '@nextcloud/vue/components/NcNoteCard'
import { useReminderDate } from '../composables/useReminderDate.ts'
import { clearReminder, setReminder } from '../services/reminderService.ts'
import { logger } from '../shared/logger.ts'

const props = defineProps<{
	node: INode
}>()

const emit = defineEmits<{
	close: [void]
}>()

const { hasDueDate, customDueDate, nowDate, isValid } = useReminderDate(props.node)

const opened = ref(true)
const picker = useTemplateRef('picker')

onMounted(() => {
	picker.value?.focus?.()
	if (!hasDueDate.value) {
		picker.value?.showPicker?.()
	}
})

/**
 * Set the custom reminder
 */
async function setCustom(): Promise<void> {
	// Handle input cleared or invalid date
	if (!isValid.value) {
		showError(t('files_reminders', 'Please choose a valid date & time'))
		return
	}

	try {
		await setReminder(props.node.fileid!, customDueDate.value!)
		const node = props.node.clone()
		node.attributes['reminder-due-date'] = customDueDate.value!.toISOString()
		emitEventBus('files:node:updated', node)
		showSuccess(t('files_reminders', 'Reminder set for "{fileName}"', { fileName: props.node.displayname }))
		onClose()
	} catch (error) {
		logger.error('Failed to set reminder', { error })
		showError(t('files_reminders', 'Failed to set reminder'))
	}
}

/**
 * Clear the reminder
 */
async function clear(): Promise<void> {
	try {
		await clearReminder(props.node.fileid!)
		const node = props.node.clone()
		node.attributes['reminder-due-date'] = ''
		emitEventBus('files:node:updated', node)
		showSuccess(t('files_reminders', 'Reminder cleared for "{fileName}"', { fileName: props.node.displayname }))
		onClose()
	} catch (error) {
		logger.error('Failed to clear reminder', { error })
		showError(t('files_reminders', 'Failed to clear reminder'))
	}
}

/**
 * Close the modal
 */
function onClose(): void {
	opened.value = false
	emit('close')
}
</script>

<template>
	<NcDialog
		v-if="opened"
		:name="t('files_reminders', `Set reminder for '{fileName}'`, { fileName: node.displayname })"
		outTransition
		size="small"
		closeOnClickOutside
		@closing="onClose">
		<form
			id="set-custom-reminder-form"
			class="custom-reminder-modal"
			@submit.prevent="setCustom">
			<NcDateTimePickerNative
				id="set-custom-reminder"
				ref="picker"
				v-model="customDueDate"
				:label="t('files_reminders', 'Reminder at custom date & time')"
				:min="nowDate"
				:required="true"
				type="datetime-local" />

			<NcNoteCard v-if="isValid && customDueDate" type="info">
				{{ t('files_reminders', 'We will remind you of this file') }}
				<NcDateTime :timestamp="customDueDate" />
			</NcNoteCard>

			<NcNoteCard v-else type="error">
				{{ t('files_reminders', 'Please choose a valid date & time') }}
			</NcNoteCard>
		</form>
		<template #actions>
			<!-- Cancel pick -->
			<NcButton variant="tertiary" @click="onClose">
				{{ t('files_reminders', 'Cancel') }}
			</NcButton>

			<!-- Clear reminder -->
			<NcButton v-if="hasDueDate" @click="clear">
				{{ t('files_reminders', 'Clear reminder') }}
			</NcButton>

			<!-- Set reminder -->
			<NcButton
				:disabled="!isValid"
				variant="primary"
				form="set-custom-reminder-form"
				type="submit">
				{{ t('files_reminders', 'Set reminder') }}
			</NcButton>
		</template>
	</NcDialog>
</template>

<style lang="scss" scoped>
.custom-reminder-modal {
	margin: 0 12px;
}
</style>
