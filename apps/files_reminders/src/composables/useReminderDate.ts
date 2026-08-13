/**
 * SPDX-FileCopyrightText: 2023 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import type { INode } from '@nextcloud/files'

import { computed, onUnmounted, ref } from 'vue'
import { getInitialCustomDueDate } from '../shared/utils.ts'

/**
 * How often the "now" lower bound is refreshed while the dialog stays open.
 */
const NOW_REFRESH_INTERVAL = 30_000

/**
 * Encapsulates the due date state of the custom reminder dialog.
 *
 * @param node - The file or folder node the reminder belongs to
 */
export function useReminderDate(node: INode) {
	const existingDueDate = node.attributes['reminder-due-date']
		? new Date(node.attributes['reminder-due-date'])
		: undefined

	const hasDueDate = ref(Boolean(existingDueDate))
	const customDueDate = ref<Date | undefined>(existingDueDate ?? getInitialCustomDueDate())
	const nowDate = ref(new Date())

	const timer = window.setInterval(() => {
		nowDate.value = new Date()
	}, NOW_REFRESH_INTERVAL)

	onUnmounted(() => window.clearInterval(timer))

	const isValid = computed(() => {
		const value = customDueDate.value
		return value instanceof Date && !Number.isNaN(value.getTime())
	})

	return { hasDueDate, customDueDate, nowDate, isValid }
}
