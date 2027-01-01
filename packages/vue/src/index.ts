/**
 * @weui-skill/vue · 宋代美学 Vue3 组件库
 *
 * 组件不自带样式，使用方需要引入两份 CSS：
 *   import "@weui-skill/vue/style.css";
 *   import "@weui-skill/vue/themes/song-aesthetic.css";
 *
 * 与 React 版（@weui-skill/react）共用同一套 ax- BEM 类名与主题 token，两版视觉完全一致。
 */

export { default as Icon } from "./components/Icon/Icon.vue";
export type { IconProps, IconName } from "./components/Icon/Icon.vue";

export { default as Button } from "./components/Button/Button.vue";
export type { ButtonProps } from "./components/Button/Button.vue";

export { default as Spinner } from "./components/Spinner/Spinner.vue";
export type { SpinnerProps } from "./components/Spinner/Spinner.vue";

export { default as Link } from "./components/Link/Link.vue";
export type { LinkProps } from "./components/Link/Link.vue";

export { default as Title } from "./components/Typography/Title.vue";
export type { TitleProps } from "./components/Typography/Title.vue";
export { default as Text } from "./components/Typography/Text.vue";
export type { TextProps, TextSize, TextType } from "./components/Typography/Text.vue";
export { default as Paragraph } from "./components/Typography/Paragraph.vue";
export type { ParagraphProps, ParagraphSize } from "./components/Typography/Paragraph.vue";
export { default as Code } from "./components/Typography/Code.vue";
export { default as Mark } from "./components/Typography/Mark.vue";
export { default as CopyButton } from "./components/Typography/CopyButton.vue";
export type { CopyButtonProps } from "./components/Typography/CopyButton.vue";

export { Space, Row, Col, LayoutWithParts as Layout, LayoutHeader, LayoutContent, LayoutFooter } from "./components/Grid/Grid";
export { LayoutSider } from "./components/Grid/Grid";
export type { SiderProps } from "./components/Grid/Grid";
export type {
  SpaceSize,
  SpaceDirection,
  SpaceAlign,
  RowGutter,
  ColSpan,
  ColOffset,
} from "./components/Grid/Grid";

export { default as Field } from "./components/Field/Field.vue";
export type { FieldProps } from "./components/Field/Field.vue";
export { useFieldA11y } from "./components/Field/useFieldA11y";
export type { FieldIds, FieldA11y } from "./components/Field/useFieldA11y";

export { default as Input } from "./components/Input/Input.vue";
export type { InputProps } from "./components/Input/Input.vue";

export { default as Textarea } from "./components/Textarea/Textarea.vue";
export type { TextareaProps } from "./components/Textarea/Textarea.vue";

export { default as CheckGroup } from "./components/Check/CheckGroup.vue";
export type { CheckGroupProps } from "./components/Check/CheckGroup.vue";
export { default as Checkbox } from "./components/Check/Checkbox.vue";
export type { CheckboxProps } from "./components/Check/Checkbox.vue";
export { default as Radio } from "./components/Check/Radio.vue";
export type { RadioProps } from "./components/Check/Radio.vue";

export { default as Switch } from "./components/Switch/Switch.vue";
export type { SwitchProps } from "./components/Switch/Switch.vue";

export { default as Tag } from "./components/Tag/Tag.vue";
export type { TagProps } from "./components/Tag/Tag.vue";

export { default as Segmented } from "./components/Segmented/Segmented.vue";
export type { SegmentedProps, SegmentedOption } from "./components/Segmented/Segmented.vue";

export { default as Rate } from "./components/Rate/Rate.vue";
export type { RateProps } from "./components/Rate/Rate.vue";

export { default as InputNumber } from "./components/InputNumber/InputNumber.vue";
export type { InputNumberProps } from "./components/InputNumber/InputNumber.vue";

export { default as Slider } from "./components/Slider/Slider.vue";
export type { SliderProps } from "./components/Slider/Slider.vue";

export { default as Search } from "./components/Search/Search.vue";
export type { SearchProps } from "./components/Search/Search.vue";

export { default as AutoComplete } from "./components/AutoComplete/AutoComplete.vue";
export type { AutoCompleteProps, AutoCompleteOption } from "./components/AutoComplete/AutoComplete.vue";

export { default as Upload } from "./components/Upload/Upload.vue";
export type { UploadProps, UploadFileItem } from "./components/Upload/Upload.vue";

export { default as Form } from "./components/Form/Form.vue";
export type { FormProps } from "./components/Form/Form.vue";
export { default as FormGroup } from "./components/Form/FormGroup.vue";
export type { FormGroupProps } from "./components/Form/FormGroup.vue";

export { default as Calendar } from "./components/Calendar/Calendar.vue";
export type { CalendarProps, CalendarView } from "./components/Calendar/Calendar.vue";

export { default as Transfer } from "./components/Transfer/Transfer.vue";
export type { TransferProps, TransferItem } from "./components/Transfer/Transfer.vue";

export { default as Tree } from "./components/Tree/Tree.vue";
export type { TreeProps, TreeNode } from "./components/Tree/Tree.vue";

export { default as TreeSelect } from "./components/TreeSelect/TreeSelect.vue";
export type { TreeSelectProps } from "./components/TreeSelect/TreeSelect.vue";

export { default as Cascader } from "./components/Cascader/Cascader.vue";
export type { CascaderProps, CascaderOption } from "./components/Cascader/Cascader.vue";

export { default as Table } from "./components/Table/Table.vue";
export type { TableProps, TableColumn, TableRowData } from "./components/Table/Table.vue";

export { default as Divider } from "./components/Divider/Divider.vue";
export type { DividerProps } from "./components/Divider/Divider.vue";

export { default as Avatar } from "./components/Avatar/Avatar.vue";
export type { AvatarProps, AvatarSize, AvatarStatus } from "./components/Avatar/Avatar.vue";
export { AvatarGroup } from "./components/Avatar/AvatarGroup";
export type { AvatarGroupProps } from "./components/Avatar/AvatarGroup";

export { default as Badge } from "./components/Badge/Badge.vue";
export type { BadgeProps } from "./components/Badge/Badge.vue";

export { default as Card } from "./components/Card/Card.vue";
export type { CardProps, CardPad, CardActionsLayout } from "./components/Card/Card.vue";

export { default as Alert } from "./components/Alert/Alert.vue";
export type { AlertProps, AlertVariant } from "./components/Alert/Alert.vue";

export { default as Empty } from "./components/Empty/Empty.vue";
export type { EmptyProps, EmptyScene } from "./components/Empty/Empty.vue";

export { default as Kbd } from "./components/Kbd/Kbd.vue";

export { default as Tabs } from "./components/Tabs/Tabs.vue";
export type { TabsProps, TabItem } from "./components/Tabs/Tabs.vue";

export { default as Breadcrumb } from "./components/Breadcrumb/Breadcrumb.vue";
export type { BreadcrumbProps, BreadcrumbItem } from "./components/Breadcrumb/Breadcrumb.vue";

export { default as List } from "./components/List/List.vue";
export type { ListProps, ListItemData, ListAction } from "./components/List/List.vue";

export { default as Accordion } from "./components/Accordion/Accordion.vue";
export type { AccordionProps, AccordionItem } from "./components/Accordion/Accordion.vue";

export { default as Steps } from "./components/Steps/Steps.vue";
export type { StepsProps, StepItem, StepStatus } from "./components/Steps/Steps.vue";

export { default as Progress } from "./components/Progress/Progress.vue";
export type { ProgressProps, ProgressStatus, ProgressType } from "./components/Progress/Progress.vue";

export { default as Skeleton } from "./components/Skeleton/Skeleton.vue";
export type { SkeletonProps } from "./components/Skeleton/Skeleton.vue";

export { default as Statistic } from "./components/Statistic/Statistic.vue";
export type { StatisticProps } from "./components/Statistic/Statistic.vue";

export { default as Timeline } from "./components/Timeline/Timeline.vue";
export type { TimelineProps, TimelineItem, TimelineStatus } from "./components/Timeline/Timeline.vue";

export { default as Descriptions } from "./components/Descriptions/Descriptions.vue";
export type {
  DescriptionsProps,
  DescriptionsItem,
  DescriptionsLayout,
  DescriptionsSize,
} from "./components/Descriptions/Descriptions.vue";

export { default as Result } from "./components/Result/Result.vue";
export type { ResultProps, ResultStatus } from "./components/Result/Result.vue";

export { default as Dropdown } from "./components/Dropdown/Dropdown.vue";
export type { DropdownProps, DropdownItem } from "./components/Dropdown/Dropdown.vue";

export { default as Tooltip } from "./components/Tooltip/Tooltip.vue";
export type { TooltipProps } from "./components/Tooltip/Tooltip.vue";

export { default as Popover } from "./components/Popover/Popover.vue";
export type { PopoverProps } from "./components/Popover/Popover.vue";

export { default as Popconfirm } from "./components/Popconfirm/Popconfirm.vue";
export type { PopconfirmProps } from "./components/Popconfirm/Popconfirm.vue";

export { default as Select } from "./components/Select/Select.vue";
export type { SelectProps, SelectOption } from "./components/Select/Select.vue";

export { Menu } from "./components/Menu/Menu";
export type { MenuEntry, MenuItemType, MenuGroup, MenuDivider, MenuMode } from "./components/Menu/Menu";

export { default as Modal } from "./components/Modal/Modal.vue";
export type { ModalProps } from "./components/Modal/Modal.vue";

export { default as Drawer } from "./components/Drawer/Drawer.vue";
export type { DrawerProps } from "./components/Drawer/Drawer.vue";

export { default as Toast } from "./components/Toast/Toast.vue";
export type { ToastProps, ToastPosition, ToastType } from "./components/Toast/Toast.vue";

export { default as Notification } from "./components/Notification/Notification.vue";
export type { NotificationProps } from "./components/Notification/Notification.vue";

export { default as Pagination } from "./components/Pagination/Pagination.vue";
export type { PaginationProps } from "./components/Pagination/Pagination.vue";

export { default as Anchor } from "./components/Anchor/Anchor.vue";
export type { AnchorProps, AnchorItem } from "./components/Anchor/Anchor.vue";

export { Carousel } from "./components/Carousel/Carousel";
export type { CarouselProps } from "./components/Carousel/Carousel";

export { default as Image } from "./components/Image/Image.vue";
export type { ImageProps } from "./components/Image/Image.vue";

export { default as TimePicker } from "./components/TimePicker/TimePicker.vue";
export type { TimePickerProps } from "./components/TimePicker/TimePicker.vue";

export { default as BackTop } from "./components/BackTop/BackTop.vue";
export type { BackTopProps } from "./components/BackTop/BackTop.vue";

export { default as FloatButton } from "./components/FloatButton/FloatButton.vue";
export type { FloatButtonProps } from "./components/FloatButton/FloatButton.vue";
export { default as FloatButtonGroup } from "./components/FloatButton/FloatButtonGroup.vue";
export type { FloatButtonGroupProps } from "./components/FloatButton/FloatButtonGroup.vue";

export { default as Banner } from "./components/Banner/Banner.vue";
export type { BannerProps, BannerVariant } from "./components/Banner/Banner.vue";

export { default as DatePicker } from "./components/DatePicker/DatePicker.vue";
export type { DatePickerProps } from "./components/DatePicker/DatePicker.vue";

export { default as DateRangePicker } from "./components/DatePicker/DateRangePicker.vue";
export type { DateRangePickerProps } from "./components/DatePicker/DateRangePicker.vue";

export { computeOverlayPosition, focusableIn, trapFocus, lockScroll } from "./components/_overlay";
export type { Placement, Rect } from "./components/_overlay";

export { cx } from "./utils";
export type { ControlSize } from "./types";
export { applyTheme, getTheme, themeInitScript, THEME_ATTRIBUTE, THEME_STORAGE_KEY } from "./theme";
export type { ThemeMode } from "./theme";
