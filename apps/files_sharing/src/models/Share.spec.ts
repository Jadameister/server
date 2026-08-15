/**
 * SPDX-FileCopyrightText: 2025 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import { beforeAll, describe, expect, test } from 'vitest'
import { ATOMIC_PERMISSIONS } from '../lib/SharePermissionsToolBox.js'
import Share from './Share.ts'

/**
 * Build a minimal share payload carrying the given permission set.
 *
 * @param permissions - the raw permission bitmask
 */
function shareWith(permissions: number): Share {
	return new Share({
		id: 1,
		share_type: 0,
		uid_owner: 'admin',
		displayname_owner: 'admin',
		permissions,
		item_type: 'folder',
		path: '/test',
	})
}

describe('Share permission getters', () => {
	beforeAll(() => {
		window.OC = {
			...window.OC,
			PERMISSION_READ: ATOMIC_PERMISSIONS.READ,
			PERMISSION_UPDATE: ATOMIC_PERMISSIONS.UPDATE,
			PERMISSION_CREATE: ATOMIC_PERMISSIONS.CREATE,
			PERMISSION_DELETE: ATOMIC_PERMISSIONS.DELETE,
			PERMISSION_SHARE: ATOMIC_PERMISSIONS.SHARE,
		}
	})

	test('read permission is reported for a read-only share', () => {
		expect(shareWith(ATOMIC_PERMISSIONS.READ).hasReadPermission).toBe(true)
	})

	test('read permission is not reported when absent', () => {
		expect(shareWith(ATOMIC_PERMISSIONS.CREATE).hasReadPermission).toBe(false)
	})

	test('update permission is reported when present', () => {
		expect(shareWith(ATOMIC_PERMISSIONS.READ | ATOMIC_PERMISSIONS.UPDATE).hasUpdatePermission).toBe(true)
	})

	test('update permission is not reported when absent', () => {
		expect(shareWith(ATOMIC_PERMISSIONS.READ).hasUpdatePermission).toBe(false)
	})

	test('create permission is reported when present', () => {
		expect(shareWith(ATOMIC_PERMISSIONS.READ | ATOMIC_PERMISSIONS.CREATE).hasCreatePermission).toBe(true)
	})

	test('create permission is not reported when absent', () => {
		expect(shareWith(ATOMIC_PERMISSIONS.READ).hasCreatePermission).toBe(false)
	})

	test('delete permission is reported when present', () => {
		expect(shareWith(ATOMIC_PERMISSIONS.READ | ATOMIC_PERMISSIONS.DELETE).hasDeletePermission).toBe(true)
	})

	test('delete permission is not reported when absent', () => {
		expect(shareWith(ATOMIC_PERMISSIONS.READ).hasDeletePermission).toBe(false)
	})

	test('share permission is reported when present', () => {
		expect(shareWith(ATOMIC_PERMISSIONS.READ | ATOMIC_PERMISSIONS.SHARE).hasSharePermission).toBe(true)
	})

	test('share permission is not reported when absent', () => {
		expect(shareWith(ATOMIC_PERMISSIONS.READ).hasSharePermission).toBe(false)
	})

	test('an empty permission set reports nothing', () => {
		const share = shareWith(ATOMIC_PERMISSIONS.NONE)
		expect(share.hasReadPermission).toBe(false)
		expect(share.hasUpdatePermission).toBe(false)
		expect(share.hasCreatePermission).toBe(false)
		expect(share.hasDeletePermission).toBe(false)
		expect(share.hasSharePermission).toBe(false)
	})
})
