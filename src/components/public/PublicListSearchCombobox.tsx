'use client';

import AdminListSearchCombobox, {
  type AdminListSearchComboboxProps,
  type AdminListSearchItem,
} from '@/components/search/AdminListSearchCombobox';

/**
 * Public listing typeahead: same combobox behavior as admin, styled for mh-events-search.
 */
export default function PublicListSearchCombobox<T extends AdminListSearchItem>(
  props: AdminListSearchComboboxProps<T>,
) {
  return (
    <AdminListSearchCombobox
      {...props}
      className={props.className ?? 'relative w-full mh-typeahead'}
      inputClassName={props.inputClassName ?? 'mh-typeahead-input'}
    />
  );
}
