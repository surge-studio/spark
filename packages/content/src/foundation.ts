import type { ComponentContent } from './components';

function guide(
  note: string,
  ...props: [string, string, string][]
): ComponentContent {
  return {
    usage: { note },
    props: props.map(([name, type, description]) => ({
      name,
      type,
      description,
    })),
  };
}

// The guides display the same TypeScript file that powers each live example.
export const foundation = {
  accordion: guide(
    'Give every item a stable value. Base UI uses an array even when only one section can be open.',
    [
      'value, defaultValue',
      'string[]',
      'Control the expanded panels or set their initial state.',
    ],
    ['multiple', 'boolean', 'Let more than one section stay open.'],
    [
      'onValueChange',
      '(value: string[]) => void',
      'Receive the expanded item values.',
    ]
  ),
  alert: guide(
    'Use an alert for a message that needs to stay on screen. Choose a toast for temporary confirmations.',
    [
      'variant',
      "'default' | 'destructive'",
      'Emphasise an error or keep an informational tone.',
    ],
    [
      'role',
      'AriaRole',
      'Defaults to alert. Use status for a less urgent announcement.',
    ]
  ),
  'alert-dialog': guide(
    'Keep the dialog open until the operation succeeds. Include a clear cancel action and name the consequence of the primary action.',
    ['open, defaultOpen', 'boolean', 'Set controlled or initial visibility.'],
    [
      'onOpenChange',
      '(open: boolean) => void',
      'Receive open and close requests.',
    ],
    [
      'AlertDialogContent.size',
      "'default' | 'sm'",
      'Choose the confirmation panel width.',
    ]
  ),
  'aspect-ratio': guide(
    'The parent sets the width. Place an image with object-cover inside to crop it to the frame.',
    ['ratio', 'number', 'Divide the intended width by its height.'],
    [
      'className',
      'string',
      'Style the frame, including its border and clipping.',
    ]
  ),
  attachment: guide(
    'Use AttachmentGroup for several files. Keep upload progress in your application and pass the current state down.',
    [
      'state',
      "'idle' | 'uploading' | 'processing' | 'error' | 'done'",
      'Indicate the file lifecycle.',
    ],
    [
      'orientation',
      "'horizontal' | 'vertical'",
      'Place metadata beside or below the preview.',
    ],
    ['size', "'default' | 'sm' | 'xs'", 'Choose the spacing and label size.']
  ),
  avatar: guide(
    'Supply AvatarImage with an alt description when using a photo. Keep a short fallback visible if loading fails.',
    ['size', "'sm' | 'default' | 'lg'", 'Set the diameter.'],
    ['AvatarImage.src', 'string', 'Provide an image URL.'],
    [
      'AvatarFallback.delay',
      'number',
      'Wait this many milliseconds before displaying the fallback.',
    ]
  ),
  badge: guide(
    'Use a word alongside colour to convey status. A badge can also render as a link.',
    [
      'variant',
      "'default' | 'secondary' | 'outline' | 'destructive' | 'ghost' | 'link'",
      'Choose a level of emphasis.',
    ],
    [
      'render',
      'ReactElement',
      'Replace the default span with a link or other element.',
    ]
  ),
  breadcrumb: guide(
    'Place each link inside BreadcrumbItem. Keep the current page as plain text and use BreadcrumbEllipsis for collapsed ancestors.',
    ['BreadcrumbLink.href', 'string', 'Set the destination URL.'],
    [
      'BreadcrumbLink.render',
      'ReactElement',
      'Supply the link component from your router.',
    ],
    [
      'BreadcrumbSeparator.children',
      'ReactNode',
      'Override the default chevron.',
    ]
  ),
  'button-group': guide(
    'Button Group includes Button in the registry install. Give the group a name and label icon buttons individually. The current percentage also resets zoom.',
    [
      'orientation',
      "'horizontal' | 'vertical'",
      'Set the axis for joined borders and corners.',
    ],
    [
      'aria-label',
      'string',
      'Name the set of controls for assistive technology.',
    ]
  ),
  calendar: guide(
    'Calendar uses React DayPicker. Choose single, multiple or range mode and match the selected value to that mode.',
    ['mode', "'single' | 'multiple' | 'range'", 'Set the selection model.'],
    [
      'selected',
      'Date | Date[] | DateRange',
      'Set the selection for the active mode.',
    ],
    [
      'onSelect',
      'OnSelectHandler',
      'Receive a selection compatible with the mode.',
    ],
    [
      'disabled',
      'Matcher | Matcher[]',
      'Exclude dates using a rule, date or range.',
    ]
  ),
  card: guide(
    'Use CardAction inside CardHeader for a menu. CardContent and CardFooter can be omitted independently.',
    [
      'size',
      "'default' | 'sm'",
      'Set consistent padding and spacing for every section.',
    ],
    ['className', 'string', 'Set the width or adjust the surface style.']
  ),
  carousel: guide(
    'Keep navigation buttons within the available width. Embla supplies drag gestures and an imperative API when you need it.',
    ['orientation', "'horizontal' | 'vertical'", 'Set the slide direction.'],
    ['opts', 'EmblaOptionsType', 'Configure snapping, alignment or looping.'],
    [
      'setApi',
      '(api: CarouselApi) => void',
      'Connect external pagination or navigation.',
    ]
  ),
  chart: guide(
    'Map each data key to a label and a theme colour. ChartContainer sets up the theme and sizing. Import the series and axes directly from Recharts.',
    [
      'config',
      'ChartConfig',
      'Map series keys to labels, colours or per-theme colours.',
    ],
    [
      'children',
      'ReactElement',
      'Render a Recharts chart inside a responsive container.',
    ],
    [
      'initialDimension',
      '{ width: number, height: number }',
      'Provide an initial size before the container is measured.',
    ]
  ),
  checkbox: guide(
    'Wrap the checkbox in a label for a larger target. The indeterminate state represents a partial selection.',
    [
      'checked, defaultChecked',
      'boolean',
      'Control the value or set an initial state.',
    ],
    [
      'indeterminate',
      'boolean',
      'Indicate that only some child items are selected.',
    ],
    [
      'onCheckedChange',
      '(checked: boolean) => void',
      'Receive the new state after an interaction.',
    ]
  ),
  'code-block': guide(
    'Pass the original string to CodeBlockCopyButton to copy clean text. Use individual CodeBlockLine elements to mark additions and removals.',
    [
      'CodeBlockContent.lineNumbers',
      'boolean',
      'Number each line of a text block.',
    ],
    ['CodeBlockContent.wrap', 'boolean', 'Wrap long lines to fit the panel.'],
    ['CodeBlockCopyButton.value', 'string', 'Write this text to the clipboard.']
  ),
  collapsible: guide(
    'Use a single disclosure for optional details. Set keepMounted on CollapsibleContent to preserve uncontrolled inputs while closed.',
    ['open, defaultOpen', 'boolean', 'Manage the visible state.'],
    ['onOpenChange', '(open: boolean) => void', 'Receive toggle requests.'],
    ['disabled', 'boolean', 'Prevent the trigger from changing the open state.']
  ),
  combobox: guide(
    'Pass the complete collection to the root. For object values, supply itemToStringLabel and a stable comparison function.',
    [
      'items',
      'readonly T[]',
      'Source options for filtering and keyboard navigation.',
    ],
    ['multiple', 'boolean', 'Allow more than one selection.'],
    [
      'onValueChange',
      '(value: T | null) => void',
      'Receive the chosen option in single selection mode.',
    ],
    [
      'ComboboxInput.showClear',
      'boolean',
      'Show a button to clear the current value.',
    ]
  ),
  command: guide(
    'Use the arrow keys and Enter to run a command. Spark uses Base UI Autocomplete for the inline list. Supply an explicit value when an item includes icons or nested labels.',
    [
      'shouldFilter',
      'boolean',
      'Disable local matching when supplying remote results.',
    ],
    [
      'filter',
      '(value, search, keywords) => number',
      'Return a positive number to include an item. Results keep their original order.',
    ],
    [
      'CommandItem.onSelect',
      '(value: string) => void',
      'Run the highlighted item with Enter or a click.',
    ],
    [
      'CommandItem.keywords',
      'string[]',
      'Match synonyms as well as the command name.',
    ]
  ),
  'context-menu': guide(
    'Attach the trigger to a focusable selection and offer the same actions in a toolbar for users who cannot right-click.',
    [
      'open, defaultOpen',
      'boolean',
      'Control or initialise the menu’s visibility.',
    ],
    [
      'ContextMenuItem.disabled',
      'boolean',
      'Show an unavailable action without allowing selection.',
    ],
    [
      'ContextMenuCheckboxItem.onCheckedChange',
      '(checked: boolean) => void',
      'Update a persistent setting.',
    ]
  ),
  'data-table': guide(
    'Select a column name to sort. String headers sort automatically. A custom header renderer can call the TanStack column methods directly.',
    [
      'columns',
      'ColumnDef<TData, TValue>[]',
      'Describe how each column reads and renders values.',
    ],
    ['data', 'TData[]', 'Supply a stable array of records.'],
    ['defaultSorting', 'SortingState', 'Set an initial sort order.'],
    ['empty', 'ReactNode', 'Replace the empty row message.']
  ),
  'date-picker': guide(
    'The trigger opens a single-selection calendar. Pass a controlled value and onValueChange to store the date in your project.',
    [
      'value, defaultValue',
      'Date',
      'Provide a controlled value or an initial selection.',
    ],
    [
      'onValueChange',
      '(date: Date | undefined) => void',
      'Receive a local date or undefined when cleared.',
    ],
    [
      'calendarProps',
      'SingleCalendarProps',
      'Pass month bounds and disabled dates to Calendar.',
    ],
    [
      'formatDate',
      '(date: Date) => string',
      'Format the chosen date for the trigger.',
    ]
  ),
  direction: guide(
    'Set the HTML dir attribute alongside DirectionProvider. This keeps native text layout and Base UI keyboard behaviour in sync.',
    [
      'direction',
      "'ltr' | 'rtl'",
      'Set the direction for nested Base UI components.',
    ],
    [
      'children',
      'ReactNode',
      'Wrap a page or a smaller region that needs its own direction.',
    ]
  ),
  drawer: guide(
    'Provide a close action in addition to the swipe gesture. The drawer can snap between intermediate heights.',
    [
      'swipeDirection',
      "'down' | 'up' | 'left' | 'right'",
      'Set the direction for dismissal.',
    ],
    ['showSwipeHandle', 'boolean', 'Display a grip on the swipe edge.'],
    [
      'snapPoints',
      '(number | string)[]',
      'Set the available resting positions.',
    ]
  ),
  empty: guide(
    'Describe what belongs here and provide the first useful action. A filtered collection can offer to clear the search instead.',
    [
      'EmptyMedia.variant',
      "'default' | 'icon'",
      'Frame an icon or use unstyled media.',
    ],
    [
      'EmptyContent.children',
      'ReactNode',
      'Provide a link, button or small form.',
    ]
  ),
  field: guide(
    'Connect the label to the input with htmlFor. Put related fields inside a FieldSet and use FieldLegend to name the group.',
    [
      'orientation',
      "'vertical' | 'horizontal' | 'responsive'",
      'Switch between a stack, a row or a container-aware layout.',
    ],
    ['data-invalid', 'boolean', 'Colour the field when validation fails.'],
    [
      'FieldError.errors',
      '{ message?: string }[]',
      'Present validation messages without duplicates.',
    ]
  ),
  form: guide(
    'Form uses Base UI validation. Each named FormField connects its label, control and error. Spark Input and Select can replace FormControl.',
    [
      'validationMode',
      "'onSubmit' | 'onBlur' | 'onChange'",
      'Choose when fields are checked.',
    ],
    [
      'errors',
      'Record<string, string | string[]>',
      'Supply errors keyed by field name.',
    ],
    [
      'onFormSubmit',
      '(values, details) => void',
      'Process the form after validation succeeds.',
    ]
  ),
  'hover-card': guide(
    'Keep essential information in the link. The preview is supplementary, and touch users can follow the destination directly.',
    ['HoverCardTrigger.href', 'string', 'Specify the linked destination.'],
    [
      'HoverCardTrigger.delay',
      'number',
      'Set the opening delay in milliseconds.',
    ],
    [
      'HoverCardContent.align',
      "'start' | 'center' | 'end'",
      'Align the preview with its trigger.',
    ]
  ),
  'input-group': guide(
    'Keep units outside the editable value. Use InputGroupTextarea for multiline content and InputGroupButton for an embedded action.',
    [
      'InputGroupAddon.align',
      "'inline-start' | 'inline-end' | 'block-start' | 'block-end'",
      'Position the extra content around the control.',
    ],
    [
      'InputGroupButton.size',
      "'xs' | 'sm' | 'icon-xs' | 'icon-sm'",
      'Fit actions inside the field.',
    ]
  ),
  'input-otp': guide(
    'Provide one slot per character. Pasting the entire code fills all slots, and the browser still sees one accessible input.',
    ['maxLength', 'number', 'Limit the number of characters.'],
    ['pattern', 'string', 'Restrict accepted characters.'],
    ['onComplete', '(value: string) => void', 'Receive the completed code.']
  ),
  item: guide(
    'Use ItemGroup and ItemSeparator to build a list. Render a link at the root when the whole row should navigate.',
    ['variant', "'default' | 'outline' | 'muted'", 'Set the row surface.'],
    ['size', "'default' | 'sm' | 'xs'", 'Adjust the row density.'],
    [
      'render',
      'ReactElement',
      'Replace the root element while keeping the row styling.',
    ]
  ),
  kbd: guide(
    'Use KbdGroup for a combination. The host application registers the shortcut.',
    ['children', 'ReactNode', 'Display a key name, symbol or icon.'],
    ['aria-label', 'string', 'Spell out symbols that screen readers may skip.']
  ),
  label: guide(
    'Use a unique id for each input, especially when rendering a list. Clicking the label should focus its control.',
    ['htmlFor', 'string', 'Match the id of the associated field.'],
    ['children', 'ReactNode', 'Supply the visible control name.']
  ),
  marker: guide(
    'Use a marker for a named point in a history or activity list. Keep the label short so the divider has room.',
    [
      'variant',
      "'default' | 'separator' | 'border'",
      'Set the treatment around the label.',
    ],
    ['render', 'ReactElement', 'Choose a semantic element for the marker.']
  ),
  menubar: guide(
    'Give each menu a trigger and a content panel. Arrow keys move across top-level menus while the active panel is open.',
    ['aria-label', 'string', 'Name the collection of menus.'],
    [
      'MenubarItem.onClick',
      'MouseEventHandler',
      'Run an action on keyboard or pointer selection.',
    ],
    [
      'MenubarCheckboxItem.checked',
      'boolean',
      'Show the state of a toggleable setting.',
    ]
  ),
  'native-select': guide(
    'Use the native picker when the host platform should handle interaction. NativeSelectOptGroup groups related options.',
    [
      'size',
      "'default' | 'sm'",
      'Match the standard or compact control height.',
    ],
    ['value, defaultValue', 'string', 'Set the current or starting option.'],
    [
      'onChange',
      'ChangeEventHandler<HTMLSelectElement>',
      'Read the selected option from event.currentTarget.value.',
    ]
  ),
  'navigation-menu': guide(
    'Group related destinations in NavigationMenuContent. Use Menubar when choosing an item performs an action.',
    [
      'NavigationMenuLink.href',
      'string',
      'Provide a destination for native link behaviour.',
    ],
    [
      'NavigationMenuItem.value',
      'string',
      'Identify a panel in controlled mode.',
    ],
    ['value, defaultValue', 'string | null', 'Choose the visible panel.']
  ),
  pagination: guide(
    'Use real destinations for each result page. This preview keeps changes local. Add PaginationEllipsis to abbreviate longer lists.',
    ['PaginationLink.href', 'string', 'Link to a page of results.'],
    [
      'PaginationLink.isActive',
      'boolean',
      'Mark the current page visually and with aria-current.',
    ],
    ['PaginationPrevious.text', 'string', 'Localise the previous-page label.']
  ),
  progress: guide(
    'Keep the accessible name stable while the number updates. The root draws its own track and indicator.',
    [
      'value',
      'number | null',
      'Set a measured value or use null for an indeterminate task.',
    ],
    ['min, max', 'number', 'Set the range. Defaults to 0 through 100.'],
    ['format', 'Intl.NumberFormatOptions', 'Configure the displayed number.']
  ),
  questionnaire: guide(
    'Use a named QuestionnaireItem per step. Add QuestionnaireNext and QuestionnairePrevious for longer forms. The answers are available as form data.',
    [
      'item, defaultItem',
      'string',
      'Control the active step or pick the first step.',
    ],
    ['onItemChange', '(item: string) => void', 'Receive the new step name.'],
    [
      'QuestionnaireItem.multiple',
      'boolean',
      'Allow several choices for one question.',
    ]
  ),
  'radio-group': guide(
    'Give each option a stable value and a visible name. The arrow keys move between choices.',
    [
      'value, defaultValue',
      'string',
      'Control the selection or choose an initial option.',
    ],
    [
      'onValueChange',
      '(value: string) => void',
      'Receive the newly selected value.',
    ],
    ['name', 'string', 'Identify the group in form submissions.']
  ),
  resizable: guide(
    'Give the group a bounded height. Drag the separator or focus it and use the arrow keys. Percentages are strings and numeric sizes are pixels.',
    [
      'orientation',
      "'horizontal' | 'vertical'",
      'Set the axis of the panel group.',
    ],
    [
      'ResizablePanel.defaultSize',
      'number | string',
      'Set an initial panel size.',
    ],
    [
      'ResizablePanel.minSize',
      'number | string',
      'Keep the panel useful at its smallest size.',
    ],
    [
      'ResizableHandle.withHandle',
      'boolean',
      'Show a visual grip on the divider.',
    ]
  ),
  'scroll-area': guide(
    'Set a height or maximum height to create a scrollable viewport. Keep row controls reachable by keyboard.',
    ['className', 'string', 'Bound the viewport and style the frame.'],
    ['children', 'ReactNode', 'Supply the scrolling content.']
  ),
  select: guide(
    'Pass an items mapping to the root when labels and stored values differ. Use Combobox if the list needs search.',
    [
      'value, defaultValue',
      'T | null',
      'Set a controlled or initial selection.',
    ],
    ['onValueChange', '(value: T | null) => void', 'Receive the chosen value.'],
    [
      'SelectTrigger.size',
      "'default' | 'sm'",
      'Match the height of other controls.',
    ],
    [
      'SelectContent.alignItemWithTrigger',
      'boolean',
      'Align the selected row with the trigger when space permits.',
    ]
  ),
  separator: guide(
    'Give a vertical separator a parent with a defined height. Use a semantic separator for a meaningful boundary between regions.',
    [
      'orientation',
      "'horizontal' | 'vertical'",
      'Set the direction of the rule.',
    ],
    ['className', 'string', 'Adjust margins, thickness or colour.']
  ),
  sheet: guide(
    'Use the sheet for focused editing without losing the current view. Keep state above the content when edits should survive dismissal.',
    [
      'SheetContent.side',
      "'top' | 'right' | 'bottom' | 'left'",
      'Choose the edge for the panel.',
    ],
    [
      'SheetContent.showCloseButton',
      'boolean',
      'Display the built-in close action.',
    ],
    [
      'onOpenChange',
      '(open: boolean) => void',
      'Receive requests to show or hide the panel.',
    ]
  ),
  sidebar: guide(
    'For an app shell, use collapsible="icon" with SidebarTrigger and SidebarInset. On smaller screens the collapsible version opens in a sheet. The embedded example stays inside its frame.',
    [
      'Sidebar.collapsible',
      "'offcanvas' | 'icon' | 'none'",
      'Choose how the panel behaves when closed.',
    ],
    [
      'SidebarProvider.defaultOpen',
      'boolean',
      'Set the initial desktop state.',
    ],
    [
      'SidebarProvider.keyboardShortcut',
      'string | false',
      'Set the Ctrl or Command shortcut key. Defaults to B. Pass false to opt out.',
    ],
    [
      'SidebarProvider.persist',
      'boolean',
      'Write the desktop state to the sidebar_state cookie. Defaults to true.',
    ]
  ),
  skeleton: guide(
    'Match the final dimensions of the content to reduce layout shifts. Announce a single loading state for the group.',
    ['className', 'string', 'Set the height, width, shape and pulse styling.'],
    [
      'aria-hidden',
      'boolean',
      'Hide purely decorative placeholders from assistive technology.',
    ]
  ),
  spinner: guide(
    'When adjacent text describes the task, put the status role on the group and mark the icon as decorative.',
    ['aria-label', 'string', 'Name the operation when the icon stands alone.'],
    ['className', 'string', 'Adjust size and text colour.']
  ),
  table: guide(
    'Use TableCaption or an accessible name for the table. Add DataTable when the headers need sorting.',
    ['children', 'ReactNode', 'Compose header, body, footer and caption.'],
    ['TableHead.scope', 'string', 'Identify a column, row or header group.'],
    ['TableCell.colSpan', 'number', 'Span more than one column.']
  ),
  textarea: guide(
    'Pair the field with a label and set a minimum height for long descriptions. Use a controlled value when edits update a live preview.',
    ['rows', 'number', 'Set a starting number of text rows.'],
    ['maxLength', 'number', 'Limit the number of characters.'],
    [
      'onChange',
      'ChangeEventHandler<HTMLTextAreaElement>',
      'Receive the edited text.',
    ]
  ),
  toast: guide(
    'Mount a single Toaster near the app root. Use toast.add from event handlers and keep its returned id to update or close that notification.',
    [
      'Toaster.timeout',
      'number',
      'Set the default dismissal delay in milliseconds.',
    ],
    ['Toaster.limit', 'number', 'Limit how many toasts are visible together.'],
    [
      'toast.add',
      '(options) => string',
      'Show a title, optional description, type or action.',
    ]
  ),
  typography: guide(
    'Keep heading levels in document order. Use as to change the semantic tag while preserving the chosen type style.',
    [
      'variant',
      "'h1'–'h4' | 'p' | 'blockquote' | 'code' | 'lead' | 'large' | 'small' | 'muted'",
      'Select the scale and decoration.',
    ],
    ['as', 'HTML tag', 'Override the default semantic element.'],
    ['className', 'string', 'Adjust spacing, colour or weight.']
  ),
};
