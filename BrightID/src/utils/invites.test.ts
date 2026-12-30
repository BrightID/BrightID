import { getInvites } from '@/utils/invites';
import { INVITE_ACTIVE } from '@/utils/constants';
import { NodeApi } from '@/api/brightId';

jest.mock('@/utils/filesystem', () => ({ saveImage: jest.fn() }));
jest.mock('@/reducer/connectionsSlice', () => ({
  selectConnectionById: jest.fn(),
}));
jest.mock('@/reducer/userSlice', () => ({
  userSelector: (state) => state.user,
}));

const group = { id: 'group1', name: 'Group 1', aesKey: 'key' };
const state = {
  user: { id: 'me' },
  keypair: { secretKey: new Uint8Array(64) },
  groups: { groups: [group] },
};
const getState = () => state as unknown as RootState;
const dispatch = ((action) => action(dispatch, getState)) as AppDispatch;

// The group of the second invite is unknown and has no data to decrypt.
const readable = { id: 'invite1', group: 'group1', inviter: 'a', data: 'x_y' };
const unreadable = { id: 'invite2', group: 'group2', inviter: 'b' };
const api = {
  getInvites: () => Promise.resolve([readable, unreadable]),
} as unknown as NodeApi;

const poll = (oldInvites: Array<Invite>) =>
  getInvites(api, oldInvites)(dispatch, getState, undefined);

describe('getInvites', () => {
  const expected = [{ ...readable, groupObj: group, state: INVITE_ACTIVE }];

  test('excludes invites of unknown groups', async () => {
    expect(await poll([])).toEqual(expected);
  });

  test('keeps invites on the next poll', async () => {
    expect(await poll(await poll([]))).toEqual(expected);
  });

  test('ignores stored invites without a group', async () => {
    const stored = [
      ...expected,
      { ...unreadable, data: 'x_y', groupObj: undefined, state: INVITE_ACTIVE },
    ] as Array<Invite>;
    expect(await poll(stored)).toEqual(expected);
  });
});
