import * as React from 'react';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';

/** Radix items cannot use an empty value, so "All …" options get this one. */
const EMPTY_VALUE = '__empty__';

type OptionData = {
    value: string;
    label: React.ReactNode;
    disabled: boolean;
    className?: string;
};

type OptionProps = {
    value?: string | number;
    children?: React.ReactNode;
    disabled?: boolean;
    className?: string;
};

/** The change a select reports, shaped like a native change event's target. */
export type SelectFieldChangeEvent = {
    target: { value: string; name?: string };
};

type SelectFieldProps = {
    id?: string;
    name?: string;
    value?: string | number;
    defaultValue?: string | number;
    onChange?: (event: SelectFieldChangeEvent) => void;
    onValueChange?: (value: string) => void;
    required?: boolean;
    disabled?: boolean;
    placeholder?: string;
    className?: string;
    contentClassName?: string;
    children: React.ReactNode;
    'aria-label'?: string;
    'aria-describedby'?: string;
    'aria-invalid'?: boolean;
};

/** Reads the <option> children (directly, in arrays or in fragments). */
function collectOptions(children: React.ReactNode): OptionData[] {
    const options: OptionData[] = [];

    React.Children.forEach(children, (child) => {
        if (!React.isValidElement<OptionProps>(child)) {
            return;
        }

        if (child.type === React.Fragment) {
            options.push(...collectOptions(child.props.children));

            return;
        }

        if (child.type !== 'option') {
            return;
        }

        const { value, children: label, disabled, className } = child.props;

        options.push({
            value:
                value !== undefined
                    ? String(value)
                    : React.Children.toArray(label)
                          .filter(
                              (part) =>
                                  typeof part === 'string' ||
                                  typeof part === 'number',
                          )
                          .join(''),
            label,
            disabled: Boolean(disabled),
            className,
        });
    });

    return options;
}

/**
 * A drop-in for a native <select> with <option> children. Its list opens
 * inside the page, kept within the screen on phones, instead of the
 * browser's own popup that can spill past the viewport. With a name it
 * submits like a native select through a hidden input. A disabled option
 * with an empty value becomes the placeholder.
 */
export function SelectField({
    id,
    name,
    value,
    defaultValue,
    onChange,
    onValueChange,
    required,
    disabled,
    placeholder,
    className,
    contentClassName,
    children,
    ...aria
}: SelectFieldProps) {
    const options = collectOptions(children);
    const isControlled = value !== undefined;
    // Like a native select, an uncontrolled one starts on its first usable option.
    const [uncontrolledValue, setUncontrolledValue] = React.useState(() =>
        defaultValue !== undefined
            ? String(defaultValue)
            : (options.find((option) => !option.disabled)?.value ?? ''),
    );
    const currentValue = isControlled ? String(value) : uncontrolledValue;

    const placeholderOption = options.find(
        (option) => option.value === '' && option.disabled,
    );
    const items = options.filter((option) => option !== placeholderOption);
    const hasEmptyItem = items.some((option) => option.value === '');

    const radixValue =
        currentValue === '' ? (hasEmptyItem ? EMPTY_VALUE : '') : currentValue;

    const change = (next: string) => {
        const nextValue = next === EMPTY_VALUE ? '' : next;

        if (!isControlled) {
            setUncontrolledValue(nextValue);
        }

        onValueChange?.(nextValue);
        onChange?.({ target: { value: nextValue, name } });
    };

    return (
        <>
            <Select
                value={radixValue}
                onValueChange={change}
                required={required}
                disabled={disabled}
            >
                <SelectTrigger
                    id={id}
                    className={cn('min-w-0 bg-transparent', className)}
                    {...aria}
                >
                    <SelectValue
                        placeholder={placeholder ?? placeholderOption?.label}
                    />
                </SelectTrigger>
                <SelectContent
                    avoidCollisions
                    collisionPadding={8}
                    className={cn('max-w-[calc(100vw-1rem)]', contentClassName)}
                >
                    {items.map((option) => {
                        const itemValue =
                            option.value === '' ? EMPTY_VALUE : option.value;

                        return (
                            <SelectItem
                                key={itemValue}
                                value={itemValue}
                                disabled={option.disabled}
                                className={option.className}
                            >
                                {option.label}
                            </SelectItem>
                        );
                    })}
                </SelectContent>
            </Select>
            {name && <input type="hidden" name={name} value={currentValue} />}
        </>
    );
}
