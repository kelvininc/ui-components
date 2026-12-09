import {
	ComponentProps,
	CSSProperties,
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState
} from "react";
import { selectHelper } from "@kelvininc/react-ui-components/client";
import { useArgs } from "storybook/preview-api";
import { action } from "storybook/actions";
import {
	DEFAULT_PORTAL_Z_INDEX,
	EActionButtonType,
	ECreateOptionStatus,
	EComponentSize,
	EIconName,
	KvActionButtonIcon,
	KvDropdownBase,
	KvSearch,
	KvSelectCreateOption,
	KvSingleSelectDropdown,
	KvSingleSelectDropdownCustomEvent
} from "@kelvininc/react-ui-components/client";
import { StoryObj, StoryFn, Meta } from "@storybook/react-webpack5";
import {
	SMALL_SET_DROPDOWN_OPTIONS_MOCK,
	TIMEZONES_DROPDOWN_OPTIONS_MOCK,
	LARGE_SET_DROPDOWN_OPTIONS_MOCK,
	TAGS_DROPDOWN_OPTIONS_MOCK
} from "../../../../../mocks/dropdown.mock";
import {
	CREATE_STORY_DERIVED_ARGS,
	CREATE_TAG_ERROR,
	NEW_TAG_COLORS,
	NEW_TAG_INPUT_CONFIG
} from "./config";
import { buildTagOption, getCreateTagLabel, requestTagCreation } from "./utils";
import * as styles from "./SingleSelectDropdown.module.scss";
import * as editorStyles from "./ExternalEditor.module.scss";

type SingleSelectDropdownArgs = ComponentProps<typeof KvSingleSelectDropdown>;

/** A single select dropdown that stores the selected option in the story args. Its test id is `single-select`. */
const SingleSelectDropdownTemplate: StoryFn<SingleSelectDropdownArgs> = (
	args
) => {
	const [, updateArgs] = useArgs();

	const onOptionSelected = useCallback(
		({ detail }: CustomEvent<string>) =>
			updateArgs({ selectedOption: detail }),
		[updateArgs]
	);

	return (
		<KvSingleSelectDropdown
			data-test-id="single-select"
			{...args}
			onOptionSelected={onOptionSelected}
		/>
	);
};

const meta = {
	title: "Inputs/Dropdown/Select/Single Select Dropdown",
	component: KvSingleSelectDropdown,
	render: SingleSelectDropdownTemplate,
	argTypes: {
		isOpen: {
			control: { type: "boolean" }
		},
		icon: {
			control: { type: "text" }
		},
		placeholder: {
			control: { type: "text" }
		},
		searchable: {
			control: { type: "boolean" }
		},
		required: {
			control: { type: "boolean" }
		},
		disabled: {
			control: { type: "boolean" }
		},
		label: {
			control: { type: "text" }
		},
		helpText: {
			control: { type: "text" }
		},
		errorState: {
			control: { type: "text" }
		},
		selectedOption: {
			control: { type: "text" }
		},
		displayPrefix: {
			control: { type: "text" }
		},
		inputSize: {
			control: { type: "radio" },
			options: Object.values(EComponentSize)
		},
		counter: {
			control: { type: "boolean" }
		},
		shortcuts: {
			control: { type: "boolean" }
		}
	}
} satisfies Meta<typeof KvSingleSelectDropdown>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	args: {
		options: SMALL_SET_DROPDOWN_OPTIONS_MOCK,
		selectedOption: "option2",
		label: "Options",
		placeholder: "Select an option",
		icon: EIconName.Layer,
		shortcuts: true
	}
};

export const DisplayPrefix: Story = {
	args: {
		options: SMALL_SET_DROPDOWN_OPTIONS_MOCK,
		selectedOption: "option2",
		placeholder: "Select an option",
		displayPrefix: "View:",
		inputSize: EComponentSize.Small
	}
};

export const SubOptions: Story = {
	args: {
		options: TIMEZONES_DROPDOWN_OPTIONS_MOCK,
		selectedOption: "UTC-12",
		label: "Timezone",
		placeholder: "Select a timezone",
		icon: EIconName.Time,
		searchable: true,
		shortcuts: true
	}
};

export const Virtualization: Story = {
	args: {
		options: LARGE_SET_DROPDOWN_OPTIONS_MOCK,
		selectedOption: "option2",
		label: "Options",
		placeholder: "Select an option",
		icon: EIconName.Layer,
		shortcuts: true
	}
};

type ExternalSearchArgs = SingleSelectDropdownArgs & {
	/** What is typed in the search outside the dropdown */
	searchTerm?: string;
};

const ExternalSearchTemplate: StoryFn<ExternalSearchArgs> = ({
	searchTerm,
	...args
}) => {
	const [, updateArgs] = useArgs<ExternalSearchArgs>();
	const { options, placeholder, isOpen } = args;
	const searchRef = useRef<HTMLKvSearchElement>(null);

	const filteredOptions = useMemo(
		() =>
			selectHelper.searchDropdownOptions(searchTerm ?? "", options ?? {}),
		[searchTerm, options]
	);

	useEffect(() => {
		if (!searchRef.current) {
			return;
		}

		const element = searchRef.current;
		if (isOpen) {
			element.focus();
		} else {
			element.blur();
		}
	}, [isOpen]);

	return (
		<KvSingleSelectDropdown
			{...args}
			actionElement={searchRef.current as HTMLElement | null}
			filteredOptions={filteredOptions}
			onOptionSelected={({ detail }) =>
				updateArgs({
					searchTerm: detail,
					selectedOption: detail,
					isOpen: false
				})
			}
			onOpenStateChange={({ detail }) => updateArgs({ isOpen: detail })}
		>
			<KvSearch
				ref={searchRef}
				slot="dropdown-action"
				value={searchTerm}
				placeholder={placeholder}
				onFocus={() => updateArgs({ isOpen: true })}
				onTextChange={({ detail }) =>
					updateArgs({ searchTerm: detail })
				}
				onClickResetButton={() => updateArgs({ searchTerm: undefined })}
			/>
		</KvSingleSelectDropdown>
	);
};

export const ExternalSearch: StoryObj<ExternalSearchArgs> = {
	render: ExternalSearchTemplate,
	args: {
		shortcuts: true,
		isOpen: false,
		placeholder: "Write here the option name you're looking for",
		options: SMALL_SET_DROPDOWN_OPTIONS_MOCK
	},
	parameters: {
		controls: { exclude: ["searchTerm"] }
	}
};

type AddOptionArgs = SingleSelectDropdownArgs & {
	/** What is typed in the dropdown's search, which the add option names */
	searchTerm?: string;
};

const AddOptionTemplate: StoryFn<AddOptionArgs> = ({ searchTerm, ...args }) => {
	const [, updateArgs] = useArgs<AddOptionArgs>();

	const addNewOption = (newOption: string) =>
		updateArgs({
			options: {
				...args.options,
				[newOption]: { label: newOption, value: newOption }
			}
		});

	return (
		<KvSingleSelectDropdown
			{...args}
			createOptionPlaceholder={getCreateTagLabel(searchTerm)}
			onSearchChange={({ detail }) => updateArgs({ searchTerm: detail })}
			onOptionSelected={({ detail: newOption }) =>
				updateArgs({ selectedOption: newOption })
			}
			onOptionCreated={({ detail: newOption }) => addNewOption(newOption)}
		/>
	);
};

export const AddOption: StoryObj<AddOptionArgs> = {
	render: AddOptionTemplate,
	args: {
		placeholder: "Please select a tag",
		searchPlaceholder: "Search for Tags",
		options: TAGS_DROPDOWN_OPTIONS_MOCK,
		label: "Tags",
		shortcuts: false,
		minSearchOptions: 0,
		canAddItems: true,
		noResultsFoundConfig: { header: "No tags found" }
	},
	parameters: {
		controls: { exclude: CREATE_STORY_DERIVED_ARGS }
	}
};

type AddOptionAsyncArgs = AddOptionArgs & {
	/** Makes the simulated request creating the tag fail */
	failCreation?: boolean;
};

const AddOptionAsyncTemplate: StoryFn<AddOptionAsyncArgs> = ({
	failCreation,
	searchTerm,
	...args
}) => {
	const [, updateArgs] = useArgs<AddOptionAsyncArgs>();

	const onOptionCreated = async ({
		detail: label
	}: KvSingleSelectDropdownCustomEvent<string>) => {
		updateArgs({
			createOptionState: { status: ECreateOptionStatus.Loading }
		});

		try {
			const value = await requestTagCreation(failCreation);

			// The option is added with the success, which selects it
			updateArgs({
				options: { ...args.options, [value]: { label, value } },
				createOptionState: {
					status: ECreateOptionStatus.Success,
					optionKey: value
				}
			});
		} catch {
			updateArgs({
				createOptionState: {
					status: ECreateOptionStatus.Error,
					error: CREATE_TAG_ERROR
				}
			});
		}
	};

	return (
		<KvSingleSelectDropdown
			{...args}
			createOptionPlaceholder={getCreateTagLabel(searchTerm)}
			onSearchChange={({ detail }) => updateArgs({ searchTerm: detail })}
			onCreateFormToggle={({ detail: isOpen }) =>
				action("createFormToggle")(isOpen)
			}
			onOptionCreated={onOptionCreated}
			onOptionSelected={({ detail }) =>
				updateArgs({ selectedOption: detail })
			}
		/>
	);
};

export const AddOptionAsync: StoryObj<AddOptionAsyncArgs> = {
	render: AddOptionAsyncTemplate,
	args: {
		...AddOption.args,
		createOptionState: { status: ECreateOptionStatus.Idle },
		failCreation: false
	},
	argTypes: {
		failCreation: {
			control: { type: "boolean" },
			description: "Makes the simulated request creating the tag fail"
		}
	},
	parameters: {
		controls: { exclude: CREATE_STORY_DERIVED_ARGS }
	}
};

type AddOptionCustomRowArgs = AddOptionArgs & {
	/**
	 * What is typed in the create row since the create form last opened or
	 * closed. Until then the row holds the search term, as the default form does.
	 */
	typedName?: string;
};

const AddOptionCustomRowTemplate: StoryFn<AddOptionCustomRowArgs> = ({
	searchTerm,
	typedName,
	...args
}) => {
	const [, updateArgs] = useArgs<AddOptionCustomRowArgs>();
	const { options = {}, createOptionState } = args;

	const newTagColor =
		NEW_TAG_COLORS[Object.keys(options).length % NEW_TAG_COLORS.length];

	// The row stays mounted, so it is laid out as soon as the form opens: it
	// starts over on the event instead of remounting
	const onCreateFormToggle = ({
		detail: isOpen
	}: KvSingleSelectDropdownCustomEvent<boolean>) => {
		action("createFormToggle")(isOpen);
		updateArgs({ typedName: undefined });
	};

	const onOptionCreated = async ({
		detail: label
	}: KvSingleSelectDropdownCustomEvent<string>) => {
		updateArgs({
			createOptionState: { status: ECreateOptionStatus.Loading }
		});

		const value = await requestTagCreation();

		updateArgs({
			options: {
				...options,
				[value]: buildTagOption(label, value, newTagColor)
			},
			createOptionState: {
				status: ECreateOptionStatus.Success,
				optionKey: value
			}
		});
	};

	return (
		<KvSingleSelectDropdown
			{...args}
			createOptionPlaceholder={getCreateTagLabel(searchTerm)}
			onSearchChange={({ detail }) => updateArgs({ searchTerm: detail })}
			onCreateFormToggle={onCreateFormToggle}
			onOptionCreated={onOptionCreated}
			onOptionSelected={({ detail }) =>
				updateArgs({ selectedOption: detail })
			}
		>
			{/*
			 * The row is portaled with the list, out of the story's root, where
			 * React's own handlers (onClick, onKeyDown...) never fire: only the
			 * Stencil components' events reach the story, so nothing else in the
			 * row is interactive. The create option's `valueChanged`, `clickCreate`
			 * and `clickCancel` bubble up and drive the form, and `valueChanged`
			 * also keeps the row's value here.
			 */}
			<div slot="create-new-option" className={styles.CreateTagRow}>
				<span
					className={styles.NewTagSwatch}
					style={{ background: newTagColor }}
				/>
				<KvSelectCreateOption
					className={styles.NewTagField}
					value={typedName ?? searchTerm}
					loading={
						createOptionState?.status ===
						ECreateOptionStatus.Loading
					}
					inputConfig={NEW_TAG_INPUT_CONFIG}
					onValueChanged={({ detail }) =>
						updateArgs({ typedName: detail })
					}
				/>
			</div>
		</KvSingleSelectDropdown>
	);
};

export const AddOptionCustomRow: StoryObj<AddOptionCustomRowArgs> = {
	render: AddOptionCustomRowTemplate,
	args: {
		...AddOption.args,
		createOptionState: { status: ECreateOptionStatus.Idle }
	},
	parameters: {
		controls: { exclude: CREATE_STORY_DERIVED_ARGS }
	}
};

type AddOptionColorPickerArgs = AddOptionCustomRowArgs & {
	/** The colour picked for the new tag. Until one is, the next one in turn. */
	tagColor?: string;
	/** If `true` the create row's colour picker is open */
	colorPickerOpen?: boolean;
};

// The swatch takes its colour from `--swatch-color`
const getSwatchStyle = (color: string) =>
	({ "--swatch-color": color }) as CSSProperties;

const AddOptionColorPickerTemplate: StoryFn<AddOptionColorPickerArgs> = ({
	searchTerm,
	typedName,
	tagColor,
	colorPickerOpen,
	...args
}) => {
	const [, updateArgs] = useArgs<AddOptionColorPickerArgs>();
	const { options = {}, createOptionState } = args;

	const newTagColor =
		tagColor ??
		NEW_TAG_COLORS[Object.keys(options).length % NEW_TAG_COLORS.length];

	// The row starts over, with its picker closed, whenever the form opens or closes
	const onCreateFormToggle = ({
		detail: isOpen
	}: KvSingleSelectDropdownCustomEvent<boolean>) => {
		action("createFormToggle")(isOpen);
		updateArgs({
			typedName: undefined,
			tagColor: undefined,
			colorPickerOpen: false
		});
	};

	const onOptionCreated = async ({
		detail: label
	}: KvSingleSelectDropdownCustomEvent<string>) => {
		updateArgs({
			createOptionState: { status: ECreateOptionStatus.Loading }
		});

		const value = await requestTagCreation();

		updateArgs({
			options: {
				...options,
				[value]: buildTagOption(label, value, newTagColor)
			},
			createOptionState: {
				status: ECreateOptionStatus.Success,
				optionKey: value
			}
		});
	};

	return (
		<KvSingleSelectDropdown
			{...args}
			createOptionPlaceholder={getCreateTagLabel(searchTerm)}
			onSearchChange={({ detail }) => updateArgs({ searchTerm: detail })}
			onCreateFormToggle={onCreateFormToggle}
			onOptionCreated={onOptionCreated}
			onOptionSelected={({ detail }) =>
				updateArgs({ selectedOption: detail })
			}
		>
			{/*
			 * The picker is a dropdown of its own, whose palette is portaled to the
			 * body like the dropdown's list: a click in it still counts as inside
			 * the dropdown, and Escape closes the picker before the dropdown. Its
			 * palette sits above the dropdown's list. As in the custom row, only
			 * the Stencil components' events reach the story: plain React handlers
			 * never fire in portaled content.
			 */}
			<div slot="create-new-option" className={styles.CreateTagRow}>
				<KvDropdownBase
					isOpen={colorPickerOpen}
					zIndex={DEFAULT_PORTAL_Z_INDEX}
					onOpenStateChange={({ detail: isOpen }) =>
						updateArgs({ colorPickerOpen: isOpen })
					}
				>
					<KvActionButtonIcon
						slot="action"
						className={styles.ColorSwatch}
						style={getSwatchStyle(newTagColor)}
						icon={EIconName.Square}
						type={EActionButtonType.Tertiary}
						size={EComponentSize.Small}
						active={colorPickerOpen}
						onClickButton={() =>
							updateArgs({ colorPickerOpen: !colorPickerOpen })
						}
					/>
					<div slot="list" className={styles.ColorPalette}>
						{NEW_TAG_COLORS.map((color) => (
							<KvActionButtonIcon
								key={color}
								className={styles.ColorSwatch}
								style={getSwatchStyle(color)}
								icon={EIconName.Square}
								type={EActionButtonType.Tertiary}
								size={EComponentSize.Small}
								active={color === newTagColor}
								onClickButton={() =>
									updateArgs({
										tagColor: color,
										colorPickerOpen: false
									})
								}
							/>
						))}
					</div>
				</KvDropdownBase>
				<KvSelectCreateOption
					className={styles.NewTagField}
					value={typedName ?? searchTerm}
					loading={
						createOptionState?.status ===
						ECreateOptionStatus.Loading
					}
					inputConfig={NEW_TAG_INPUT_CONFIG}
					onValueChanged={({ detail }) =>
						updateArgs({ typedName: detail })
					}
				/>
			</div>
		</KvSingleSelectDropdown>
	);
};

export const AddOptionColorPicker: StoryObj<AddOptionColorPickerArgs> = {
	render: AddOptionColorPickerTemplate,
	args: {
		...AddOption.args,
		createOptionState: { status: ECreateOptionStatus.Idle }
	},
	parameters: {
		controls: { exclude: CREATE_STORY_DERIVED_ARGS }
	}
};

/**
 * A textarea that drives a single select dropdown through `keyboardTarget`: typing filters the options, the dropdown
 * takes Up, Down, Enter and Escape while focus stays in the textarea, a selection replaces the text with the option's
 * label, and a live region announces the highlighted option.
 */
const ExternalEditorExample = (): React.JSX.Element => {
	const [editor, setEditor] = useState<HTMLTextAreaElement | null>(null);
	const [value, setValue] = useState("");
	const [open, setOpen] = useState(false);
	const [highlight, setHighlight] = useState<string>();
	const options: NonNullable<SingleSelectDropdownArgs["options"]> =
		SMALL_SET_DROPDOWN_OPTIONS_MOCK;
	const filtered = useMemo(
		() => selectHelper.searchDropdownOptions(value, options),
		[value, options]
	);
	const isOpen = open && Object.keys(filtered).length > 0;

	return (
		<div className={editorStyles["external-editor"]}>
			<label htmlFor="dropdown-editor">
				Search options from an editor
			</label>
			<p id="dropdown-editor-help">
				Type to filter. Use Up and Down to highlight, Enter to select,
				or Escape to close.
			</p>
			<textarea
				id="dropdown-editor"
				ref={setEditor}
				value={value}
				aria-describedby="dropdown-editor-help"
				onFocus={() => setOpen(true)}
				onChange={(event) => {
					setValue(event.currentTarget.value);
					setOpen(true);
				}}
			/>
			{editor && (
				<KvSingleSelectDropdown
					actionElement={editor}
					keyboardTarget={editor}
					dropdownOptions={{ placement: "top-start" }}
					options={options}
					filteredOptions={filtered}
					isOpen={isOpen}
					onOpenStateChange={(event) => setOpen(event.detail)}
					shortcuts
					autoHighlightFirst
					preserveFocus
					autoFocus={false}
					searchable={false}
					selectionClearable={false}
					onHighlightedOptionChange={(event) =>
						setHighlight(event.detail ?? undefined)
					}
					onOptionSelected={(event) =>
						setValue(options[event.detail]?.label ?? "")
					}
				>
					<span slot="dropdown-action" />
				</KvSingleSelectDropdown>
			)}
			<output role="status" aria-live="polite" aria-atomic="true">
				{isOpen && highlight
					? `Highlighted: ${options[highlight]?.label ?? highlight}`
					: ""}
			</output>
		</div>
	);
};

/** An editor's suggestion list: a dropdown that opens above a textarea and takes its navigation keys while the textarea keeps focus. */
export const ExternalEditor: Story = {
	render: () => <ExternalEditorExample />,
	parameters: {
		docs: {
			description: {
				story: "The editor keeps focus while the shared dropdown handles navigation and selection. The highlight event supplies the live announcement. Filtering and inserting the selected value belong to the consumer."
			}
		}
	}
};
