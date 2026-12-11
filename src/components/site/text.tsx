import { Fragment, type ReactNode } from 'react';

/**
 * Renders the only piece of markup the profile copy uses: `**bold**`.
 * Returns nodes rather than HTML, so nothing here is ever parsed as markup.
 */
export const emphasise = (value: string): ReactNode =>
  value.split(/\*\*(.+?)\*\*/g).map((part, index) =>
    index % 2 === 1 ? (
      <strong key={index} className="text-ink font-medium">
        {part}
      </strong>
    ) : (
      <Fragment key={index}>{part}</Fragment>
    ),
  );
