
"use client"

import * as React from "react"
import { format, getMonth, getYear } from "date-fns"
import { DropdownProps } from "react-day-picker"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ScrollArea } from "@/components/ui/scroll-area"

export function CalendarDropdown({
  value,
  onChange,
  fromMonth,
  fromYear,
  toMonth,
  toYear,
  ...props
}: DropdownProps) {
  const [month, setMonth] = React.useState(getMonth(value ?? new Date()))
  const [year, setYear] = React.useState(getYear(value ?? new Date()))

  const months = React.useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => ({
        value: i,
        label: format(new Date(year, i), "MMMM", { locale: props.locale }),
      })),
    [year, props.locale]
  )

  const years = React.useMemo(() => {
    const startYear = fromYear ?? year - 100
    const endYear = toYear ?? year + 10

    return Array.from({ length: endYear - startYear + 1 }, (_, i) => ({
      value: startYear + i,
      label: (startYear + i).toString(),
    }))
  }, [fromYear, toYear, year])

  React.useEffect(() => {
    if (!value) return
    if (getMonth(value) !== month) {
      setMonth(getMonth(value))
    }
    if (getYear(value) !== year) {
      setYear(getYear(value))
    }
  }, [value, month, year])

  return (
    <div
      {...props}
      className={cn(
        "flex flex-wrap items-center justify-center gap-2",
        props.className
      )}
    >
      <Select
        value={month.toString()}
        onValueChange={(value) => {
          setMonth(parseInt(value))
          onChange?.(new Date(year, parseInt(value)))
        }}
      >
        <SelectTrigger className="w-fit border-none p-0 text-sm font-medium focus:ring-0">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <ScrollArea className="h-40">
            {months.map((month) => (
              <SelectItem key={month.value} value={month.value.toString()}>
                {month.label}
              </SelectItem>
            ))}
          </ScrollArea>
        </SelectContent>
      </Select>
      <Select
        value={year.toString()}
        onValueChange={(value) => {
          setYear(parseInt(value))
          onChange?.(new Date(parseInt(value), month))
        }}
      >
        <SelectTrigger className="w-fit border-none p-0 text-sm font-medium focus:ring-0">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <ScrollArea className="h-40">
            {years.map((year) => (
              <SelectItem key={year.value} value={year.value.toString()}>
                {year.label}
              </SelectItem>
            ))}
          </ScrollArea>
        </SelectContent>
      </Select>
    </div>
  )
}
