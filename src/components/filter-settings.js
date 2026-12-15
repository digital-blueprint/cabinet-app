import {css, html} from 'lit';
import {ref, createRef} from 'lit/directives/ref.js';
import {AuthMixin, LangMixin, IconButton, ScopedElementsMixin} from '@dbp-toolkit/common';
import DBPLitElement from '@dbp-toolkit/common/dbp-lit-element';
import {createInstance} from '../i18n.js';
import * as commonStyles from '@dbp-toolkit/common/styles';
import {Button, Icon} from '@dbp-toolkit/common';
import {
    scopedElements as modalNotificationScopedElements,
    sendModalNotification,
} from './modal-notification.js';
import {CabinetSettings} from '../settings.js';

/** @typedef {import('@dbp-toolkit/common').Modal} Modal */
/** @template T @typedef {import('lit/directives/ref.js').Ref<T>} ElementRef */

export class CabinetFilterSettings extends ScopedElementsMixin(
    LangMixin(AuthMixin(DBPLitElement), createInstance),
) {
    constructor() {
        super();
        this.cabinetSettings = new CabinetSettings();
        this.facetVisibilityStates = {};
        /** @type {ElementRef<Modal>} */
        this.modalRef = createRef();
        this.facetConfigs = [];
        this.facetNumber = 0;
    }

    static get scopedElements() {
        return {
            ...modalNotificationScopedElements(),
            'dbp-icon': Icon,
            'dbp-button': Button,
            'dbp-icon-button': IconButton,
        };
    }

    static get properties() {
        return {
            ...super.properties,
            entryPointUrl: {type: String, attribute: 'entry-point-url'},
            facetVisibilityStates: {type: Object, attribute: false},
            facetConfigs: {type: Array, attribute: false},
        };
    }

    update(changedProperties) {
        super.update(changedProperties);
        if (changedProperties.has('auth')) {
            this.cabinetSettings.setAuth(this.auth);
        }
    }

    loadFacetVisibilityStates() {
        const saved = this.cabinetSettings.get('facetVisibilityStates');
        this.facetVisibilityStates = saved && typeof saved === 'object' ? saved : {};
    }

    get #modal() {
        const modal = this.modalRef.value;
        if (!modal) {
            throw new Error('Filter settings modal is not rendered');
        }
        return modal;
    }

    open(facetConfigs) {
        // Load the facet visibility states from localStorage again,
        // because the modal might have been closed without saving the settings
        this.loadFacetVisibilityStates();

        // Filter facetConfigs to only include items with groupId 'person' or 'file', don't include 'person.person'
        this.facetConfigs = (facetConfigs || []).filter(
            (item) =>
                (item.groupId === 'person' || item.groupId === 'file' || item['filter-group']) &&
                item.id !== 'person.person' &&
                item['filter-group']?.id !== 'category',
        );

        this.#modal.open();
    }

    close() {
        this.#modal.close();
    }

    static get styles() {
        return [
            commonStyles.getThemeCSS(),
            commonStyles.getGeneralCSS(false),
            // language=css
            css`
                #filter-modal {
                    --dbp-modal-width: 70%;
                    --dbp-modal-max-width: 700px;
                    --dbp-modal-min-width: 300px;
                    --dbp-modal-min-height: auto;
                }

                #filter-modal .modal-title {
                    display: flex;
                    justify-content: center;
                    gap: 8px;
                }

                #filter-modal .modal-title h2 {
                    font-weight: bolder;
                    font-size: 1.5em;
                    margin: 0;
                }

                #filter-modal .facets h3 {
                    font-size: 1.17em;
                }

                #filter-modal .modal-footer {
                    box-sizing: border-box;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    padding-top: 10px;
                    gap: 10px;
                    min-width: 0;
                    width: 100%;
                }

                .button-group {
                    display: flex;
                    gap: 10px;
                    max-width: 100%;
                    min-width: 0;
                }

                .modal-footer dbp-button {
                    max-width: 100%;
                    min-width: 0;
                }

                .facet-filter-icon {
                    color: var(--dbp-accent);
                    margin-top: 2px;
                    font-size: 1.3em;
                }

                .facets {
                    box-sizing: border-box;
                    display: grid;
                    grid-template-columns: minmax(0, 1fr);
                    list-style: none;
                    margin: 0;
                    max-width: 100%;
                    min-width: 0;
                    padding: 0;
                    width: 100%;
                    padding-right: 8px;
                }

                .facet-fields {
                    min-width: 0;
                }

                .facet-field {
                    align-items: center;
                    border: 1px solid var(--dbp-muted);
                    box-sizing: border-box;
                    color: var(--dbp-content);
                    display: flex;
                    height: 50px;
                    margin-bottom: 5px;
                    max-width: 100%;
                    min-width: 0;
                    width: 100%;
                }

                .category-field {
                    align-items: flex-end;
                    height: 50px;
                    display: flex;
                    min-width: 0;
                    width: 100%;
                    margin-top: 0.5em;
                }

                .category-field h3 {
                    flex: 1;
                    margin-top: 0.5em;
                    min-width: 0;
                    overflow-wrap: anywhere;
                }

                .facet-button {
                    justify-content: center;
                    display: flex;
                    align-items: center;
                    align-self: stretch;
                    flex: 0 0 50px;
                }

                .facet-title {
                    flex: 1 1 auto;
                    font-weight: 400;
                    min-width: 0;
                    text-overflow: ellipsis;
                    overflow: hidden;
                    padding-left: 5px;
                    text-align: left;
                    white-space: nowrap;
                }

                .facet-order {
                    background-color: var(--dbp-muted-surface);
                    color: var(--dbp-on-muted-surface);
                    font-weight: bolder;
                }

                .facet-field > dbp-icon-button {
                    flex: 0 0 40px;
                    font-size: 1.25rem;
                }

                .category-field dbp-icon-button {
                    flex: 0 0 40px;
                    font-size: 1.25rem;
                }

                @media only screen and (max-width: 768px) {
                    #filter-modal {
                        /* Account for the modal's 40px horizontal padding. */
                        --dbp-modal-width: calc(100vw - 80px);
                        --dbp-modal-max-width: calc(100vw - 80px);
                        --dbp-modal-min-width: 0;
                    }
                }

                @media only screen and (max-width: 490px) {
                    #filter-modal {
                        --dbp-modal-width: calc(100vw - 60px);
                        --dbp-modal-max-width: calc(100vw - 60px);
                    }

                    .facet-button {
                        flex-basis: 40px;
                    }

                    .facet-field > dbp-icon-button,
                    .category-field dbp-icon-button {
                        flex-basis: 36px;
                    }
                }

                @media (max-width: 1000px) {
                    #filter-modal .modal-footer {
                        display: grid;
                        grid-template-columns: repeat(2, minmax(0, 1fr));
                    }

                    .modal-footer .button-group {
                        grid-column: 1 / -1;
                        grid-row: 1;
                        display: grid;
                        grid-template-columns: repeat(2, minmax(0, 1fr));
                    }

                    .modal-footer > dbp-button:first-child {
                        grid-column: 1;
                        grid-row: 2;
                    }

                    .modal-footer > dbp-button:last-child {
                        grid-column: 2;
                        grid-row: 2;
                    }

                    #filter-modal .modal-footer dbp-button {
                        width: 100%;
                        display: grid;
                        justify-self: stretch;
                    }
                }

                @media (max-width: 549px) {
                    #filter-modal .modal-footer,
                    .modal-footer .button-group {
                        grid-template-columns: minmax(0, 1fr);
                    }

                    .modal-footer > dbp-button:last-child {
                        grid-column: 1;
                        grid-row: 3;
                    }
                }
            `,
        ];
    }

    /**
     * Returns the modal dialog for adding a document to a person after the document was selected
     * in the file source
     */
    getModalHtml() {
        const i18n = this._i18n;
        const buttonsDisabled =
            !this.facetConfigs || this.facetConfigs.length === 0 || !this.isLoggedIn();

        return html`
            <dbp-modal
                ${ref(this.modalRef)}
                id="filter-modal"
                modal-id="filter-modal"
                subscribe="lang"
                sticky-footer
                @dbp-modal-closed="${this.onCloseModal}">
                <div slot="title" class="modal-title">
                    <dbp-icon
                        class="facet-filter-icon"
                        title="${i18n.t('filter-settings.filter-configuration')}"
                        name="cog"></dbp-icon>
                    <h2>${i18n.t('filter-settings.filter-configuration')}</h2>
                </div>
                <div slot="header" class="header">
                    <div class="modal-notification">
                        <dbp-notification
                            id="modal-notification"
                            inline
                            lang="${this.lang}"></dbp-notification>
                    </div>
                </div>
                <ul slot="content" class="facets">
                    ${this.renderFacetList()}
                </ul>
                <div slot="footer" class="modal-footer">
                    <dbp-button
                        title="${i18n.t('filter-settings.abort')}"
                        type="is-secondary"
                        no-spinner-on-click
                        @click="${this.close}">
                        <dbp-icon name="close" aria-hidden="true"></dbp-icon>
                        ${i18n.t('filter-settings.abort')}
                    </dbp-button>

                    <div class="button-group">
                        <dbp-button
                            title="${i18n.t('filter-settings.all-filters-hide')}"
                            type="is-secondary"
                            no-spinner-on-click
                            ?disabled="${buttonsDisabled}"
                            @click="${this.hideAllFacets}">
                            <dbp-icon name="source_icons_eye-off" aria-hidden="true"></dbp-icon>
                            ${i18n.t('filter-settings.all-filters-hide')}
                        </dbp-button>
                        <dbp-button
                            title="${i18n.t('filter-settings.all-filters-show')}"
                            type="is-secondary"
                            no-spinner-on-click
                            ?disabled=${buttonsDisabled}
                            @click="${this.showAllFacets}">
                            <dbp-icon name="source_icons_eye-empty" aria-hidden="true"></dbp-icon>
                            ${i18n.t('filter-settings.all-filters-show')}
                        </dbp-button>
                    </div>

                    <dbp-button
                        title="${i18n.t('filter-settings.save')}"
                        type="is-primary"
                        ?disabled=${buttonsDisabled}
                        @click="${this.storeSettings}">
                        <dbp-icon name="save" aria-hidden="true"></dbp-icon>
                        ${i18n.t('filter-settings.save')}
                    </dbp-button>
                </div>
            </dbp-modal>
        `;
    }

    renderFacetListItem(item, key) {
        if (item['filter-group']) {
            return html`
                <li class="facet-fields ${item.id}" data-index="${key}">
                    <div class="category-field">
                        <h3>${item['filter-group'].name}</h3>
                        ${this.renderFacetGroupVisibilityIconButton(item)}
                    </div>
                </li>
            `;
        } else {
            this.facetNumber++;
            return html`
                <li class="facet-fields ${item.id}" data-index="${key}">
                    <div class="facet-field">
                        <span class="facet-button facet-order">${this.facetNumber}</span>
                        <span class="facet-title">${item.name}</span>
                        ${this.renderFacetVisibilityIconButton(item)}
                    </div>
                </li>
            `;
        }
    }

    /**
     * Sends a notification to the filter modal
     * @param {string} summary Summary of the notification
     * @param {string} body Body of the notification
     * @param {'danger' | 'info' | 'primary' | 'success' | 'warning'} type Notification type
     * @param {number|null} timeout Timeout in seconds, 0 means no timeout
     */
    sendFilterModalNotification(summary, body, type = 'info', timeout = null) {
        sendModalNotification(
            'modal-notification',
            summary,
            body,
            type,
            timeout,
            'save-filter-settings',
        );
    }

    renderFacetVisibilityIconButton(item) {
        const visible = this.facetVisibilityStates[item.id] === true;

        // We need to define "filter-settings.facet-hide" and "filter-settings.facet-show" separately,
        // or "npm run fix" will remove the translation keys
        return html`
            <dbp-icon-button
                icon-name="${visible ? 'source_icons_eye-empty' : 'source_icons_eye-off'}"
                class="facet-visibility-icon"
                title="${
                    visible
                        ? this._i18n.t('filter-settings.facet-hide', {
                              name: item.name,
                          })
                        : this._i18n.t('filter-settings.facet-show', {
                              name: item.name,
                          })
                }"
                @click="${() => {
                    this.changeFacetVisibility(item, !visible);
                }}"></dbp-icon-button>
        `;
    }

    changeFacetVisibility(item, visible) {
        // Change the visibility of the facet
        // Currently we only support toggling the visibility
        this.facetVisibilityStates[item.id] = visible;

        // Let's delete the facet visibility state if the facet is not visible anymore
        if (!visible) {
            delete this.facetVisibilityStates[item.id];
        }

        // Because the visibility state has changed, we need to re-render the list
        // Setting a property of this.facetVisibilityStates will not trigger a re-render
        this.requestUpdate();
    }

    renderFacetList() {
        if (!this.facetConfigs || this.facetConfigs.length === 0) {
            return html`
                <li>No facets configured.</li>
            `;
        }

        this.facetNumber = 0;

        return this.facetConfigs.map(this.renderFacetListItem.bind(this));
    }

    onCloseModal() {
        // Send a close event to the parent component
        this.dispatchEvent(
            new CustomEvent('close', {
                bubbles: true,
                composed: true,
            }),
        );
    }

    render() {
        // const i18n = this._i18n;
        return html`
            ${this.getModalHtml()}
        `;
    }

    storeSettings(e) {
        /**
         * @type {IconButton}
         */
        const button = e.currentTarget;
        button.start();

        // Store the current facet visibility states in localStorage
        this.cabinetSettings.set('facetVisibilityStates', this.facetVisibilityStates);

        button.stop();

        const customEvent = new CustomEvent('settingsStored', {
            detail: {...this.facetVisibilityStates},
            bubbles: true,
            composed: true,
        });
        this.dispatchEvent(customEvent);

        this.close();
    }

    hideAllFacets() {
        this.facetVisibilityStates = {};
    }

    showAllFacets() {
        // Show all facets by setting the visibility state to true for all facets in this.facetVisibilityStates
        this.facetVisibilityStates = this.facetConfigs.reduce((acc, item) => {
            acc[item.id] = true;
            return acc;
        }, {});
    }

    renderFacetGroupVisibilityIconButton(item) {
        const groupId = item['filter-group'].id;

        // Check if there is at least one facet item in this.facetVisibilityStates with the groupId that is visible
        const visible = Object.keys(this.facetVisibilityStates).some(
            (key) => this.facetVisibilityStates[key] === true && key.startsWith(groupId),
        );
        const groupName = item['filter-group'].name;

        // We need to define "filter-settings.group-hide" and "filter-settings.group-show" separately,
        // or "npm run fix" will remove the translation keys
        return html`
            <dbp-icon-button
                icon-name="${visible ? 'source_icons_eye-empty' : 'source_icons_eye-off'}"
                class="facet-visibility-icon"
                title="${
                    visible
                        ? this._i18n.t('filter-settings.group-hide', {
                              name: groupName,
                          })
                        : this._i18n.t('filter-settings.group-show', {
                              name: groupName,
                          })
                }"
                @click="${() => {
                    this.changeFacetGroupVisibility(item, !visible);
                }}"></dbp-icon-button>
        `;
    }

    changeFacetGroupVisibility(item, visible) {
        const groupId = item['filter-group'].id;

        // Find all facets in this.facetVisibilityStates that have the correct groupId and change their visibility
        this.facetConfigs.forEach((facetItem) => {
            if (facetItem.groupId === groupId) {
                this.facetVisibilityStates[facetItem.id] = visible;
            }
        });

        // Set a new states-object to trigger a re-render
        this.facetVisibilityStates = {...this.facetVisibilityStates};
    }
}
