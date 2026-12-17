import mq from 'mithril-query';
import { jest } from '@jest/globals';
import SubscriptionOptionItem from '../../../src/forum/components/SubscriptionOptionItem';
import subscriptionOptions from '../../../src/forum/utils/subscriptionOptions';
import { bootForum } from '../../helpers/forum';

beforeAll(() => bootForum());

const lurk = subscriptionOptions.find((option) => option.subscription === 'lurk')!;

describe('a subscription option', () => {
  it('shows its translated label, description and icon', () => {
    const out = mq(SubscriptionOptionItem, { ...lurk, name: 'subscription', active: false, onclick: () => {} });

    expect(out).toContainRaw('Lurking');
    expect(out).toContainRaw('Be notified of all new discussions and replies.');
    expect(out).toHaveElement('.SubscriptionOption-icon.fa-eye');
    expect(out).not.toHaveElement('.SubscriptionOption.selected');
    expect(out).not.toHaveElement('.SubscriptionOption-selectedIcon');
  });

  it('is marked when chosen', () => {
    const out = mq(SubscriptionOptionItem, { ...lurk, name: 'subscription', active: true, onclick: () => {} });

    expect(out).toHaveElement('.SubscriptionOption.selected');
    expect(out).toHaveElement('.SubscriptionOption-selectedIcon');
  });

  it('is chosen when the radio selection changes', () => {
    const onclick = jest.fn();

    const out = mq(SubscriptionOptionItem, { ...lurk, name: 'subscription', active: false, onclick });
    const radio = out.first('input') as HTMLInputElement;
    const change = radio.ownerDocument.createEvent('Event');
    change.initEvent('change');
    radio.dispatchEvent(change);

    expect(onclick).toHaveBeenCalled();
  });

  it("can't be chosen when disabled", () => {
    const onclick = jest.fn();
    const out = mq(SubscriptionOptionItem, { ...lurk, name: 'subscription', active: false, disabled: true, onclick });

    expect(out).toHaveElement('.SubscriptionOption.disabled');
    const radio = out.first('input') as HTMLInputElement;
    expect(radio.disabled).toBe(true);

    const change = radio.ownerDocument.createEvent('Event');
    change.initEvent('change');
    radio.dispatchEvent(change);

    expect(onclick).not.toHaveBeenCalled();
  });
});
