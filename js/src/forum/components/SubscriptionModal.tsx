import app from 'flarum/forum/app';
import Modal, { IInternalModalAttrs } from 'flarum/common/components/Modal';
import Button from 'flarum/common/components/Button';
import ItemList from 'flarum/common/utils/ItemList';
import generateElementId from 'flarum/common/utils/generateElementId';
import subscriptionOptions from '../utils/subscriptionOptions';
import SubscriptionOptionItem from './SubscriptionOptionItem';
import type Mithril from 'mithril';
import type Tag from 'ext:flarum/tags/common/models/Tag';
import Stream from 'flarum/common/utils/Stream';

interface ISubscriptionModalAttrs extends IInternalModalAttrs {
  model: Tag;
}

export default class SubscriptionModal extends Modal<ISubscriptionModalAttrs> {
  readonly radioGroupName = generateElementId();
  subscription!: string;
  loading: Stream<boolean>;

  oninit(vnode: Mithril.Vnode<ISubscriptionModalAttrs, this>): void {
    super.oninit(vnode);
    this.loading = Stream(false);
    this.subscription = this.attrs.model.subscription() || 'not_follow';
  }

  className() {
    return 'SubscriptionModal Modal--medium';
  }

  title() {
    return app.translator.trans('fof-follow-tags.forum.sub_controls.header', {
      tagName: this.attrs.model.name(),
    });
  }

  content() {
    return (
      <div className="Modal-body">
        {this.formOptionItems().toArray()}
        <div className="Form-group">
          <Button className="Button Button--primary" onclick={() => this.saveSubscription(this.subscription)} loading={this.loading()}>
            {app.translator.trans('fof-follow-tags.forum.sub_controls.submit_button')}
          </Button>
        </div>
      </div>
    );
  }

  formOptionItems(): ItemList<Mithril.Children> {
    const items = new ItemList<Mithril.Children>();

    items.add(
      'subscription_type',
      <fieldset className="Form-group">
        <legend className="FieldSet-label">
          {app.translator.trans('fof-follow-tags.forum.sub_controls.subscription_label', { tagName: this.attrs.model.name() })}
        </legend>
        <div className="SubscriptionOptionsList">{this.subscriptionOptionItems().toArray()}</div>
      </fieldset>,
      60
    );

    return items;
  }

  subscriptionOptionItems(): ItemList<Mithril.Children> {
    const items = new ItemList<Mithril.Children>();
    let priority = 100;

    subscriptionOptions.forEach((option, index) => {
      const attrs = {
        ...option,
        name: this.radioGroupName,
        onclick: () => {
          this.subscription = option.subscription;
        },
        active: this.subscription === option.subscription,
        disabled: option.subscription === 'hide' && this.attrs.model.isHidden(),
      };

      items.add(`subscription-option-${index}`, <SubscriptionOptionItem {...attrs} />, priority);
      priority -= 5;
    });

    return items;
  }

  /**
   * The attributes saved on the tag. Extensions may add their own, once the
   * backend allows them alongside a subscription through the
   * `FoF\FollowTags\Extend\Subscription` extender.
   */
  requestData(): Record<string, unknown> {
    return { subscription: this.subscription };
  }

  saveSubscription(subscription: string) {
    const tag = this.attrs.model;

    this.loading(true);

    this.subscription = subscription;

    // Use standard JSON:API PATCH to update the tag resource
    tag
      .save(this.requestData())
      .then(() => {
        this.loading(false);
        m.redraw();
        this.hide();
      })
      .catch(() => {
        this.loading(false);
        m.redraw();
      });
  }
}
