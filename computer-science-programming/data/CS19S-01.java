//UIL State 2019 - Sample Solution
import java.util.stream.IntStream;

public class Abhi{

    public static boolean isPrime(int number){
    	return !IntStream.rangeClosed(2, number/2).anyMatch(i -> number%i == 0); 
		}
    public static void main(String[] args) {
        
        int x = 1;
        for (int i = 2; i < 200; x++){
            if(isPrime(x)){
                i++;
                System.out.print((char)((x%26) + 64));
                if(i %20 == 0)
                    System.out.println("");
            }
        }
    }
}
