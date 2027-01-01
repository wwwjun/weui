/**
 * @weui-skill/svelte · 宋代美学 Svelte 5 组件库
 *
 * 组件不自带样式，使用方需要引入两份 CSS：
 *   import "@weui-skill/svelte/style.css";
 *   import "@weui-skill/svelte/themes/song-aesthetic.css";
 */

// 基础设施
export { default as Portal } from "./components/Portal.svelte";
export { default as Floating } from "./components/Floating.svelte";
export type { FloatingLayer, CloseReason } from "./components/Floating.svelte";

// 基础
export { default as Icon } from "./components/Icon/Icon.svelte";
export type { IconProps } from "./components/Icon/Icon.svelte";
export type { IconName } from "./components/Icon/names";

export { default as Button } from "./components/Button/Button.svelte";
export type { ButtonProps, ButtonVariant } from "./components/Button/Button.svelte";

export { default as Spinner } from "./components/Spinner/Spinner.svelte";
export type { SpinnerProps, SpinnerSize } from "./components/Spinner/Spinner.svelte";

export { default as Link } from "./components/Link/Link.svelte";
export type { LinkProps } from "./components/Link/Link.svelte";

// 表单（基础）
export { default as Field } from "./components/Field/Field.svelte";
export type { FieldProps, FieldContent, FieldIds } from "./components/Field/Field.svelte";

export { default as Input } from "./components/Input/Input.svelte";
export type { InputProps, InputVariant } from "./components/Input/Input.svelte";

export { default as Textarea } from "./components/Textarea/Textarea.svelte";
export type { TextareaProps } from "./components/Textarea/Textarea.svelte";

export { default as Checkbox } from "./components/Check/Checkbox.svelte";
export type { CheckboxProps } from "./components/Check/Checkbox.svelte";

export { default as Radio } from "./components/Check/Radio.svelte";
export type { RadioProps } from "./components/Check/Radio.svelte";

export { default as CheckGroup } from "./components/Check/CheckGroup.svelte";
export type { CheckGroupProps } from "./components/Check/CheckGroup.svelte";

export { default as Switch } from "./components/Switch/Switch.svelte";
export type { SwitchProps } from "./components/Switch/Switch.svelte";

export { default as Tag } from "./components/Tag/Tag.svelte";
export type { TagProps, TagVariant } from "./components/Tag/Tag.svelte";

export { default as Divider } from "./components/Divider/Divider.svelte";
export type { DividerProps } from "./components/Divider/Divider.svelte";

// 排版与布局
export { default as Title } from "./components/Typography/Title.svelte";
export type { TitleProps, TitleLevel } from "./components/Typography/Title.svelte";
export { default as Text } from "./components/Typography/Text.svelte";
export type { TextProps, TextSize, TextType, Copyable } from "./components/Typography/Text.svelte";
export { default as Paragraph } from "./components/Typography/Paragraph.svelte";
export type { ParagraphProps } from "./components/Typography/Paragraph.svelte";
export { default as Code } from "./components/Typography/Code.svelte";
export type { CodeProps } from "./components/Typography/Code.svelte";
export { default as Mark } from "./components/Typography/Mark.svelte";
export type { MarkProps } from "./components/Typography/Mark.svelte";
export { default as CopyButton } from "./components/Typography/CopyButton.svelte";
export type { CopyButtonProps } from "./components/Typography/CopyButton.svelte";

export { default as Space } from "./components/Grid/Space.svelte";
export type { SpaceProps, SpaceSize, SpaceDirection, SpaceAlign } from "./components/Grid/Space.svelte";
export { default as Row } from "./components/Grid/Row.svelte";
export type { RowProps, RowGutter } from "./components/Grid/Row.svelte";
export { default as Col } from "./components/Grid/Col.svelte";
export type { ColProps, ColSpan, ColOffset } from "./components/Grid/Col.svelte";
export { default as Layout } from "./components/Grid/Layout.svelte";
export type { LayoutProps } from "./components/Grid/Layout.svelte";
export { default as LayoutHeader } from "./components/Grid/LayoutHeader.svelte";
export { default as LayoutSider } from "./components/Grid/LayoutSider.svelte";
export type { SiderProps } from "./components/Grid/Layout.svelte";
export { default as LayoutContent } from "./components/Grid/LayoutContent.svelte";
export { default as LayoutFooter } from "./components/Grid/LayoutFooter.svelte";

// 数据展示
export { default as Avatar } from "./components/Avatar/Avatar.svelte";
export type { AvatarProps } from "./components/Avatar/Avatar.svelte";
export { default as AvatarGroup } from "./components/Avatar/AvatarGroup.svelte";
export type { AvatarGroupProps } from "./components/Avatar/AvatarGroup.svelte";
export { default as Badge } from "./components/Badge/Badge.svelte";
export type { BadgeProps } from "./components/Badge/Badge.svelte";
export { default as Card } from "./components/Card/Card.svelte";
export type { CardProps } from "./components/Card/Card.svelte";
export { default as Alert } from "./components/Alert/Alert.svelte";
export type { AlertProps, AlertVariant } from "./components/Alert/Alert.svelte";
export { default as Empty } from "./components/Empty/Empty.svelte";
export type { EmptyProps, EmptyScene } from "./components/Empty/Empty.svelte";
export { default as Kbd } from "./components/Kbd/Kbd.svelte";
export type { KbdProps } from "./components/Kbd/Kbd.svelte";

export { default as List } from "./components/List/List.svelte";
export type { ListProps, ListContent, ListAction, ListItemData } from "./components/List/List.svelte";
export { default as Accordion } from "./components/Accordion/Accordion.svelte";
export type { AccordionProps, AccordionItem } from "./components/Accordion/Accordion.svelte";
export { default as Steps } from "./components/Steps/Steps.svelte";
export type { StepsProps, StepItem, StepStatus } from "./components/Steps/Steps.svelte";
export { default as Progress } from "./components/Progress/Progress.svelte";
export type { ProgressProps, ProgressStatus, ProgressType } from "./components/Progress/Progress.svelte";
export { default as Skeleton } from "./components/Skeleton/Skeleton.svelte";
export type { SkeletonProps } from "./components/Skeleton/Skeleton.svelte";
export { default as Statistic } from "./components/Statistic/Statistic.svelte";
export type { StatisticProps, StatisticContent } from "./components/Statistic/Statistic.svelte";
export { default as Timeline } from "./components/Timeline/Timeline.svelte";
export type { TimelineProps, TimelineItem, TimelineStatus } from "./components/Timeline/Timeline.svelte";
export { default as Descriptions } from "./components/Descriptions/Descriptions.svelte";
export type { DescriptionsProps, DescriptionsItem, DescriptionsLayout, DescriptionsSize } from "./components/Descriptions/Descriptions.svelte";
export { default as Result } from "./components/Result/Result.svelte";
export type { ResultProps, ResultStatus } from "./components/Result/Result.svelte";

// 导航
export { default as Tabs } from "./components/Tabs/Tabs.svelte";
export type { TabsProps, TabItem } from "./components/Tabs/Tabs.svelte";
export { default as Breadcrumb } from "./components/Breadcrumb/Breadcrumb.svelte";
export type { BreadcrumbProps, BreadcrumbItem } from "./components/Breadcrumb/Breadcrumb.svelte";
export { default as Pagination } from "./components/Pagination/Pagination.svelte";
export type { PaginationProps, PageToken } from "./components/Pagination/Pagination.svelte";
export { default as Menu } from "./components/Menu/Menu.svelte";
export type { MenuProps, MenuEntry, MenuItemType, MenuGroup, MenuDivider, MenuMode } from "./components/Menu/Menu.svelte";
export { default as Dropdown } from "./components/Dropdown/Dropdown.svelte";
export type { DropdownProps, DropdownItem } from "./components/Dropdown/Dropdown.svelte";

// 浮层反馈
export { default as Tooltip } from "./components/Tooltip/Tooltip.svelte";
export type { TooltipProps, TooltipTriggerArgs } from "./components/Tooltip/Tooltip.svelte";
export { default as Popover } from "./components/Popover/Popover.svelte";
export type { PopoverProps, PopoverTriggerArgs } from "./components/Popover/Popover.svelte";
export { default as Popconfirm } from "./components/Popconfirm/Popconfirm.svelte";
export type { PopconfirmProps } from "./components/Popconfirm/Popconfirm.svelte";
export { default as Select } from "./components/Select/Select.svelte";
export type { SelectProps, SelectOption } from "./components/Select/Select.svelte";
export { default as Modal } from "./components/Modal/Modal.svelte";
export type { ModalProps } from "./components/Modal/Modal.svelte";
export { default as Drawer } from "./components/Drawer/Drawer.svelte";
export type { DrawerProps } from "./components/Drawer/Drawer.svelte";
export { default as Toast } from "./components/Toast/Toast.svelte";
export type { ToastProps, ToastPosition, ToastType } from "./components/Toast/Toast.svelte";
export { default as Notification } from "./components/Notification/Notification.svelte";
export type { NotificationProps } from "./components/Notification/Notification.svelte";

// 表单（高级）
export { default as Segmented } from "./components/Segmented/Segmented.svelte";
export type { SegmentedProps, SegmentedOption } from "./components/Segmented/Segmented.svelte";
export { default as Rate } from "./components/Rate/Rate.svelte";
export type { RateProps } from "./components/Rate/Rate.svelte";
export { default as Slider } from "./components/Slider/Slider.svelte";
export type { SliderProps } from "./components/Slider/Slider.svelte";
export { default as InputNumber } from "./components/InputNumber/InputNumber.svelte";
export type { InputNumberProps } from "./components/InputNumber/InputNumber.svelte";
export { default as Search } from "./components/Search/Search.svelte";
export type { SearchProps } from "./components/Search/Search.svelte";
export { default as AutoComplete } from "./components/AutoComplete/AutoComplete.svelte";
export type { AutoCompleteProps, AutoCompleteOption } from "./components/AutoComplete/AutoComplete.svelte";
export { default as Upload } from "./components/Upload/Upload.svelte";
export type { UploadProps, UploadFileItem } from "./components/Upload/Upload.svelte";
export { default as Form } from "./components/Form/Form.svelte";
export type { FormProps } from "./components/Form/Form.svelte";
export { default as FormGroup } from "./components/Form/FormGroup.svelte";
export type { FormGroupProps } from "./components/Form/FormGroup.svelte";

// 复杂控件
export { default as Calendar } from "./components/Calendar/Calendar.svelte";
export type { CalendarProps, CalendarView } from "./components/Calendar/Calendar.svelte";
export { default as DatePicker } from "./components/DatePicker/DatePicker.svelte";
export type { DatePickerProps } from "./components/DatePicker/DatePicker.svelte";
export { default as DateRangePicker } from "./components/DatePicker/DateRangePicker.svelte";
export type { DateRangePickerProps } from "./components/DatePicker/DateRangePicker.svelte";
export { default as Tree } from "./components/Tree/Tree.svelte";
export type { TreeProps, TreeNode } from "./components/Tree/Tree.svelte";
export { default as TreeSelect } from "./components/TreeSelect/TreeSelect.svelte";
export type { TreeSelectProps } from "./components/TreeSelect/TreeSelect.svelte";
export { default as Cascader } from "./components/Cascader/Cascader.svelte";
export type { CascaderProps, CascaderOption } from "./components/Cascader/Cascader.svelte";
export { default as Transfer } from "./components/Transfer/Transfer.svelte";
export type { TransferProps, TransferItem } from "./components/Transfer/Transfer.svelte";
export { default as Table } from "./components/Table/Table.svelte";
export type { TableProps, TableColumn, TableRowData } from "./components/Table/Table.svelte";

// 杂项
export { default as Anchor } from "./components/Anchor/Anchor.svelte";
export type { AnchorProps, AnchorItem } from "./components/Anchor/Anchor.svelte";
export { default as Carousel } from "./components/Carousel/Carousel.svelte";
export type { CarouselProps } from "./components/Carousel/Carousel.svelte";
export { default as Image } from "./components/Image/Image.svelte";
export type { ImageProps } from "./components/Image/Image.svelte";
export { default as TimePicker } from "./components/TimePicker/TimePicker.svelte";
export type { TimePickerProps } from "./components/TimePicker/TimePicker.svelte";
export { default as BackTop } from "./components/BackTop/BackTop.svelte";
export type { BackTopProps } from "./components/BackTop/BackTop.svelte";
export { default as FloatButton } from "./components/FloatButton/FloatButton.svelte";
export type { FloatButtonProps } from "./components/FloatButton/FloatButton.svelte";
export { default as FloatButtonGroup } from "./components/FloatButton/FloatButtonGroup.svelte";
export type { FloatButtonGroupProps } from "./components/FloatButton/FloatButtonGroup.svelte";
export { default as Banner } from "./components/Banner/Banner.svelte";
export type { BannerProps, BannerVariant } from "./components/Banner/Banner.svelte";

// 通用类型与主题
export type { ControlSize } from "./types";
export { applyTheme, getTheme, themeInitScript, THEME_ATTRIBUTE, THEME_STORAGE_KEY } from "./theme";
export type { ThemeMode } from "./theme";
