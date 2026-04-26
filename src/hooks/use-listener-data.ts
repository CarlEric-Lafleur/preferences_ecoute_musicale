import { useEffect, useState } from "react";
import { EMPTY_ERROR_MESSAGE } from "@/domain/constants";
import { DataLoadStatusEnum } from "@/domain/enums";
import { DataLoadStateInterface } from "@/domain/interfaces";
import { fetchListenerRecords } from "@/services/listener-data-service";

const INITIAL_DATA_LOAD_STATE: DataLoadStateInterface = {
  status: DataLoadStatusEnum.Idle,
  records: [],
  errorMessage: EMPTY_ERROR_MESSAGE,
};

export const useListenerData = (): DataLoadStateInterface => {
  const [dataLoadState, setDataLoadState] =
    useState<DataLoadStateInterface>(INITIAL_DATA_LOAD_STATE);

  useEffect(() => {
    let isMounted = true;

    const load = async (): Promise<void> => {
      setDataLoadState({
        status: DataLoadStatusEnum.Loading,
        records: [],
        errorMessage: EMPTY_ERROR_MESSAGE,
      });

      try {
        const records = await fetchListenerRecords();

        if (!isMounted) {
          return;
        }

        setDataLoadState({
          status: DataLoadStatusEnum.Success,
          records,
          errorMessage: EMPTY_ERROR_MESSAGE,
        });
      } catch (error) {
        if (!isMounted) {
          return;
        }

        setDataLoadState({
          status: DataLoadStatusEnum.Error,
          records: [],
          errorMessage: error instanceof Error ? error.message : EMPTY_ERROR_MESSAGE,
        });
      }
    };

    void load();

    return (): void => {
      isMounted = false;
    };
  }, []);

  return dataLoadState;
};
