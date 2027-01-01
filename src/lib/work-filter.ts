// The All work filter's rules, apart from the DOM so they can be tested.

/** Whether a row's skills ("interface code") include the chosen one; '' is every row. */
export const matches = (skills: string, fit: string) => fit === '' || skills.split(' ').includes(fit);

/** What a screen reader hears after a filter changes the list. */
export const statusText = (shown: number, total: number) =>
	shown === total ? `Showing all ${total} pieces` : `Showing ${shown} of ${total} pieces`;
