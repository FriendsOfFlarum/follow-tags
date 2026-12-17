import mq from 'mithril-query';
import { jest } from '@jest/globals';
import { extend } from 'flarum/common/extend';
import ModalManagerState from 'flarum/common/states/ModalManagerState';
import type Tag from 'ext:flarum/tags/common/models/Tag';
import SubscriptionModal from '../../../src/forum/components/SubscriptionModal';
import { bootForum, makeTag } from '../../helpers/forum';

beforeAll(() => bootForum());

/** The title of the option marked as chosen. */
const selected = (out: ReturnType<typeof mq>) => out.find('.SubscriptionOption.selected .SubscriptionOption-title')[0]?.textContent;

const modal = (model: Tag) => mq(SubscriptionModal, { model, state: new ModalManagerState(), animateShow: () => {}, animateHide: () => {} });

describe('choosing a subscription for a tag', () => {
  it('offers every subscription option, marking the current one', () => {
    const out = modal(makeTag('1', { subscription: 'lurk' }));

    expect(out).toContainRaw('Subscription for Tag 1');
    const group = out.first('fieldset') as HTMLFieldSetElement;

    expect(group.querySelector('legend')?.textContent).toBe('Select your subscription level for Tag 1');
    const radios = Array.from(group.querySelectorAll<HTMLInputElement>('input[type=radio]'));

    expect(radios).toHaveLength(5);
    expect(radios[0].name).toBeTruthy();
    expect(radios.every((radio) => radio.name === radios[0].name)).toBe(true);
    expect(group.querySelectorAll('input[type=radio]:checked')).toHaveLength(1);
    expect(group.querySelector('input[type=radio]:checked')?.closest('label')?.textContent).toContain('Lurking');
    expect(out.find('.SubscriptionOption.selected')).toHaveLength(1);
    expect(selected(out)).toBe('Lurking');
  });

  it('marks not following when the tag has no subscription', () => {
    const out = modal(makeTag('2'));

    expect(selected(out)).toBe('Not Following');
  });

  it("doesn't let a tag hidden from All Discussions be hidden", () => {
    const tag = makeTag('3', { isHidden: true, subscription: 'follow' });
    const save = jest.spyOn(tag, 'save').mockResolvedValue(tag as never);
    const out = modal(tag);

    expect(out.find('.SubscriptionOption.disabled')).toHaveLength(1);
    expect(out.find('.SubscriptionOption.disabled .SubscriptionOption-title')[0].textContent).toBe('Hiding');

    const disabledRadio = out.first('.SubscriptionOption.disabled input') as HTMLInputElement;
    expect(disabledRadio.disabled).toBe(true);

    const change = disabledRadio.ownerDocument.createEvent('Event');
    change.initEvent('change');
    disabledRadio.dispatchEvent(change);
    out.redraw();

    expect(selected(out)).toBe('Following');

    out.click('.Button--primary');

    expect(save).toHaveBeenCalledWith({ subscription: 'follow' });
  });

  it('saves the chosen subscription', () => {
    const tag = makeTag('4');
    const save = jest.spyOn(tag, 'save').mockResolvedValue(tag as never);
    const out = modal(tag);

    const radio = out.first('.SubscriptionOption:nth-of-type(3) input') as HTMLInputElement;
    const change = radio.ownerDocument.createEvent('Event');
    change.initEvent('change');
    radio.dispatchEvent(change);
    out.redraw();

    expect(selected(out)).toBe('Lurking');
    expect(save).not.toHaveBeenCalled();

    out.click('.Button--primary');

    expect(save).toHaveBeenCalledTimes(1);
    expect(save).toHaveBeenCalledWith({ subscription: 'lurk' });
  });

  it('lets other extensions save their own attributes with it', () => {
    const tag = makeTag('5', { subscription: 'follow' });
    const save = jest.spyOn(tag, 'save').mockResolvedValue(tag as never);

    extend(SubscriptionModal.prototype, 'requestData', function (data: Record<string, unknown>) {
      data.subscriptionLanguage = 'de';
    });

    modal(tag).click('.Button--primary');

    expect(save).toHaveBeenCalledWith({ subscription: 'follow', subscriptionLanguage: 'de' });
  });
});
