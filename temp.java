
import java.util.*;


class temp {

    boolean flag=false; ///can maintain a BOOLEan FLAg

    boolean helper(int index, int[] arr, List<Integer> temp, int sum, int n) {

        // Base condition
        if (index == arr.length) {

            if (sum == n ) {                //&& temp.get(0)==sum  if want to print value equal to sum
                System.out.println("The Subsequence is: " + temp);
                return true;
            }
return false;
           
        }

        temp.add(arr[index]);

        if(helper(index + 1, arr, temp, sum + arr[index], n))
            {
return true;
            }

        temp.remove(temp.size() - 1);

        if(helper(index + 1, arr, temp, sum, n))
            {
return true;
            }

            return false;
    }

    public static void main(String[] args) {

        Scanner sc = new Scanner(System.in);

        System.out.println("Enter the target sum:");
        int n = sc.nextInt();

        int[] arr = {1, 2, 3, 4, 5};

        List<Integer> temp = new ArrayList<>();

        temp tp = new temp();

        tp.helper(0, arr, temp, 0, n);

        sc.close();
    }
}
